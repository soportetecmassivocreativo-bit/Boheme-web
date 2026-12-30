import { createClient, type Client } from '@libsql/client';

let clientInstance: Client | null = null;

export function isTursoConfigured(): boolean {
    const url = process.env.DATABASE_URL;
    const authToken = process.env.DATABASE_AUTH_TOKEN;
    return Boolean(url && authToken && !url.includes('[SENSITIVE]'));
}

export function getTursoClient(): Client | null {
    if (clientInstance) return clientInstance;
    const url = process.env.DATABASE_URL;
    const authToken = process.env.DATABASE_AUTH_TOKEN;

    if (!url || !authToken || url.includes('[SENSITIVE]')) {
        return null;
    }

    try {
        clientInstance = createClient({ url, authToken });
        return clientInstance;
    } catch (err) {
        console.error('Failed to create Turso client:', err);
        return null;
    }
}

let tableEnsured = false;
async function ensureAppStateTable(client: Client) {
    if (tableEnsured) return;
    try {
        await client.execute(`
            CREATE TABLE IF NOT EXISTS AppState (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
        tableEnsured = true;
    } catch (err) {
        console.error('Failed to ensure AppState table in Turso:', err);
        throw err;
    }
}

export interface StrictAppStateResult<T> {
    ok: boolean;
    found: boolean;
    value: T | null;
}

/**
 * Strict AppState read that distinguishes between:
 *  - ok: false -> DB/network/parse error (NEVER overwrite DB with defaults!)
 *  - ok: true, found: false -> query succeeded and key genuinely does not exist yet
 *  - ok: true, found: true -> key exists and parsed cleanly
 */
export async function getAppStateStrict<T>(key: string): Promise<StrictAppStateResult<T>> {
    const client = getTursoClient();
    if (!client) return { ok: false, found: false, value: null };
    try {
        await ensureAppStateTable(client);
        const res = await client.execute({
            sql: 'SELECT value FROM AppState WHERE key = ?;',
            args: [key]
        });
        if (res.rows.length === 0) {
            return { ok: true, found: false, value: null };
        }
        const raw = res.rows[0].value;
        const parsed = typeof raw === 'string' ? (JSON.parse(raw) as T) : (raw as T);
        return { ok: true, found: true, value: parsed };
    } catch (err) {
        console.error(`Error reading key "${key}" from Turso:`, err);
        return { ok: false, found: false, value: null };
    }
}

export async function getAppState<T>(key: string): Promise<T | null> {
    const res = await getAppStateStrict<T>(key);
    return res.ok && res.found ? res.value : null;
}

/**
 * Safe one-time seeder: uses INSERT OR IGNORE so it can NEVER overwrite an existing key,
 * even under concurrent cold starts.
 */
export async function seedAppStateIfMissing<T>(key: string, value: T): Promise<boolean> {
    const client = getTursoClient();
    if (!client) return false;
    try {
        await ensureAppStateTable(client);
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);
        await client.execute({
            sql: `
                INSERT OR IGNORE INTO AppState (key, value, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP);
            `,
            args: [key, serialized]
        });
        return true;
    } catch (err) {
        console.error(`Error seeding key "${key}" in Turso:`, err);
        return false;
    }
}

export async function setAppState<T>(key: string, value: T): Promise<boolean> {
    const client = getTursoClient();
    if (!client) return false;
    try {
        await ensureAppStateTable(client);
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);
        await client.execute({
            sql: `
                INSERT INTO AppState (key, value, updated_at) 
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(key) DO UPDATE SET 
                    value = excluded.value, 
                    updated_at = CURRENT_TIMESTAMP;
            `,
            args: [key, serialized]
        });
        return true;
    } catch (err) {
        console.error(`Error writing key "${key}" to Turso:`, err);
        return false;
    }
}

// ============================================================================
// RELATIONAL PER-PRODUCT STORAGE (CatalogProducts)
// One SQL row per product -> atomic INSERT/UPDATE/DELETE, zero cross-product overwrites,
// no giant 10MB+ JSON blobs, and fast lightweight listing via image_manifest!
// ============================================================================

export interface CatalogProductRecord {
    id: string;
    name: string;
    description: string;
    price: number;
    image_url: string;
    categoria_slug: string;
    subcategoria_id?: number;
    subcategoria_nombre?: string;
    subcategoria_especial?: string;
    type_color?: string;
    genero?: string;
    modelo?: string;
    cinta?: string;
    stock?: number;
    disponible?: boolean;
}

function quickImageVersionHash(str: string): string {
    let h = 2166136261;
    const len = str.length;
    const step = Math.max(1, Math.floor(len / 64));
    for (let i = 0; i < len; i += step) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return `${len.toString(36)}_${(h >>> 0).toString(36)}`;
}

function splitImageList(rawImageUrl?: string): string[] {
    const raw = (rawImageUrl || '').trim();
    if (!raw) return [];
    if (raw.startsWith('[')) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.map(x => String(x || '').trim()).filter(Boolean);
            }
        } catch {
            // Fall through
        }
    }
    return [raw];
}

function joinImageList(imgs: string[]): string {
    const clean = imgs.map(x => String(x || '').trim()).filter(Boolean);
    if (clean.length === 0) return '';
    if (clean.length === 1) return clean[0];
    return JSON.stringify(clean);
}

/**
 * Converts a product's raw image_url (which may contain multi-hundred-KB data:image/... strings)
 * into a tiny URL manifest (/api/product-image/<id>/<idx>?v=<hash>) so listing queries
 * never transfer megabytes of base64 over the wire.
 */
export function computeImageManifest(productId: string, rawImageUrl?: string): string {
    const imgs = splitImageList(rawImageUrl);
    if (imgs.length === 0) return '';
    const mapped = imgs.map((img, idx) =>
        img.startsWith('data:image/')
            ? `/api/product-image/${encodeURIComponent(productId)}/${idx}?v=${quickImageVersionHash(img)}`
            : img
    );
    return joinImageList(mapped);
}

/**
 * When Admin edits a product, unchanged photos arrive as `/api/product-image/<id>/<idx>?v=...`.
 * Resolve those references back to the full stored raw data URLs from `existingRawImageUrl`
 * while preserving any newly uploaded data URLs, reordering, or deletions.
 */
export function resolveIncomingImageUrl(
    productId: string,
    existingRawImageUrl: string,
    incomingImageUrl: string
): string {
    const incomingImgs = splitImageList(incomingImageUrl);
    const existingImgs = splitImageList(existingRawImageUrl);

    if (incomingImgs.length === 0) {
        return existingRawImageUrl || '';
    }

    const resolved = incomingImgs.map((img) => {
        const match = img.match(/(?:^|\/)api\/product-image\/([^/?#]+)\/(\d+)/);
        if (match) {
            const refId = decodeURIComponent(match[1]);
            const refIdx = parseInt(match[2], 10);
            if (refId === String(productId) && !isNaN(refIdx) && existingImgs[refIdx]) {
                return existingImgs[refIdx];
            }
        }
        return img;
    });

    return joinImageList(resolved);
}

let catalogProductsTableEnsured = false;
async function ensureCatalogProductsTable(client: Client): Promise<void> {
    if (catalogProductsTableEnsured) return;
    await client.execute(`
        CREATE TABLE IF NOT EXISTS CatalogProducts (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            price REAL NOT NULL DEFAULT 0,
            image_url TEXT NOT NULL DEFAULT '',
            image_manifest TEXT NOT NULL DEFAULT '',
            categoria_slug TEXT NOT NULL,
            subcategoria_id INTEGER,
            subcategoria_nombre TEXT,
            subcategoria_especial TEXT,
            type_color TEXT,
            genero TEXT,
            modelo TEXT,
            cinta TEXT,
            stock INTEGER,
            disponible INTEGER DEFAULT 1,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    try {
        await client.execute(`ALTER TABLE CatalogProducts ADD COLUMN image_manifest TEXT NOT NULL DEFAULT '';`);
    } catch {
        // Column already exists
    }
    await client.execute(`
        CREATE INDEX IF NOT EXISTS idx_catalog_products_cat ON CatalogProducts(categoria_slug);
    `);
    await client.execute(`
        CREATE TABLE IF NOT EXISTS CatalogProductsArchive (
            archive_id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT NOT NULL,
            product_name TEXT NOT NULL,
            categoria_slug TEXT NOT NULL,
            action TEXT NOT NULL,
            snapshot_json TEXT NOT NULL,
            archived_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);
    await client.execute(`
        CREATE INDEX IF NOT EXISTS idx_catalog_archive_date ON CatalogProductsArchive(archived_at DESC);
    `);
    catalogProductsTableEnsured = true;
}

/**
 * Automatically archives the previous version of a product before any UPDATE or DELETE.
 * Keeps up to the latest 150 change records so accidentally modified/deleted items can be restored in 1 click.
 */
async function archiveProductRow(
    client: Client,
    existing: CatalogProductRecord,
    action: 'before_update' | 'before_delete'
): Promise<void> {
    try {
        await client.execute({
            sql: `
                INSERT INTO CatalogProductsArchive (product_id, product_name, categoria_slug, action, snapshot_json, archived_at)
                VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP);
            `,
            args: [
                String(existing.id),
                String(existing.name || ''),
                String(existing.categoria_slug || ''),
                action,
                JSON.stringify(existing)
            ]
        });
        // Prune very old archive records beyond the latest 150 to keep DB lean
        await client.execute(`
            DELETE FROM CatalogProductsArchive
            WHERE archive_id NOT IN (
                SELECT archive_id FROM CatalogProductsArchive ORDER BY archive_id DESC LIMIT 150
            );
        `);
    } catch (err) {
        console.error('Warning: could not archive product snapshot:', err);
    }
}

export interface ArchivedProductEntry {
    archive_id: number;
    product_id: string;
    product_name: string;
    categoria_slug: string;
    action: string;
    archived_at: string;
}

export async function listRecentArchivedProducts(limit = 40): Promise<ArchivedProductEntry[]> {
    const client = getTursoClient();
    if (!client) return [];
    try {
        await ensureCatalogProductsTable(client);
        const res = await client.execute({
            sql: `
                SELECT archive_id, product_id, product_name, categoria_slug, action, archived_at
                FROM CatalogProductsArchive
                ORDER BY archive_id DESC
                LIMIT ?;
            `,
            args: [Math.min(100, Math.max(1, limit))]
        });
        return res.rows.map((r: any) => ({
            archive_id: Number(r.archive_id),
            product_id: String(r.product_id),
            product_name: String(r.product_name || ''),
            categoria_slug: String(r.categoria_slug || ''),
            action: String(r.action || 'before_update'),
            archived_at: String(r.archived_at || '')
        }));
    } catch (err) {
        console.error('Error listing archived products:', err);
        return [];
    }
}

export async function restoreArchivedProduct(archiveId: number): Promise<CatalogProductRecord | null> {
    const client = getTursoClient();
    if (!client) return null;
    await ensureCatalogProductsTable(client);
    const res = await client.execute({
        sql: 'SELECT snapshot_json FROM CatalogProductsArchive WHERE archive_id = ?;',
        args: [Number(archiveId)]
    });
    if (res.rows.length === 0) return null;
    const snapshot = JSON.parse(String(res.rows[0].snapshot_json)) as CatalogProductRecord;
    return await insertCatalogProduct(snapshot);
}

/**
 * Fetches a paginated batch of FULL products (including raw base64 image_url)
 * for chunked backup export without hitting Vercel's 4.5MB response limit.
 */
export async function getCatalogProductsBatchFull(
    offset: number,
    limit: number
): Promise<{ products: CatalogProductRecord[]; total: number }> {
    const client = getTursoClient();
    if (!client) return { products: [], total: 0 };
    await ensureCatalogProductsTable(client);
    const countRes = await client.execute('SELECT COUNT(*) as cnt FROM CatalogProducts;');
    const total = Number(countRes.rows[0]?.cnt ?? 0);
    const res = await client.execute({
        sql: `
            SELECT id, name, description, price, image_url,
                   categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                   type_color, genero, modelo, cinta, stock, disponible
            FROM CatalogProducts
            ORDER BY categoria_slug, name, id
            LIMIT ? OFFSET ?;
        `,
        args: [Math.min(20, Math.max(1, limit)), Math.max(0, offset)]
    });
    return {
        products: res.rows.map((r) => mapCatalogRow(r as Record<string, any>)),
        total
    };
}

function mapCatalogRow(row: Record<string, any>): CatalogProductRecord {
    const rec: CatalogProductRecord = {
        id: String(row.id),
        name: String(row.name || ''),
        description: String(row.description || ''),
        price: Number(row.price) || 0,
        image_url: String(row.image_url || ''),
        categoria_slug: String(row.categoria_slug || ''),
    };
    if (row.subcategoria_id !== null && row.subcategoria_id !== undefined) {
        rec.subcategoria_id = Number(row.subcategoria_id);
    }
    if (row.subcategoria_nombre !== null && row.subcategoria_nombre !== undefined && String(row.subcategoria_nombre).trim() !== '') {
        rec.subcategoria_nombre = String(row.subcategoria_nombre);
    }
    if (row.subcategoria_especial !== null && row.subcategoria_especial !== undefined && String(row.subcategoria_especial).trim() !== '') {
        rec.subcategoria_especial = String(row.subcategoria_especial);
    }
    if (row.type_color !== null && row.type_color !== undefined && String(row.type_color).trim() !== '') {
        rec.type_color = String(row.type_color);
    }
    if (row.genero !== null && row.genero !== undefined && String(row.genero).trim() !== '') {
        rec.genero = String(row.genero);
    }
    if (row.modelo !== null && row.modelo !== undefined && String(row.modelo).trim() !== '') {
        rec.modelo = String(row.modelo);
    }
    if (row.cinta !== null && row.cinta !== undefined && String(row.cinta).trim() !== '') {
        rec.cinta = String(row.cinta);
    }
    if (row.stock !== null && row.stock !== undefined) {
        rec.stock = Number(row.stock);
    }
    if (row.disponible !== null && row.disponible !== undefined) {
        rec.disponible = Boolean(Number(row.disponible));
    }
    return rec;
}

export async function getCatalogProductsCount(): Promise<{ ok: boolean; count: number }> {
    const client = getTursoClient();
    if (!client) return { ok: false, count: 0 };
    try {
        await ensureCatalogProductsTable(client);
        const res = await client.execute('SELECT COUNT(*) as cnt FROM CatalogProducts;');
        const cnt = Number(res.rows[0]?.cnt ?? 0);
        return { ok: true, count: cnt };
    } catch (err) {
        console.error('Error counting CatalogProducts in Turso:', err);
        return { ok: false, count: 0 };
    }
}

/**
 * One-time safe migration / initial seed into CatalogProducts.
 * Uses INSERT OR IGNORE one product at a time (or small chunks) so it can NEVER overwrite
 * existing rows and NEVER hit HTTP payload limits.
 */
export async function seedCatalogProductsIfEmpty(
    products: CatalogProductRecord[]
): Promise<{ ok: boolean; seeded: boolean }> {
    const client = getTursoClient();
    if (!client) return { ok: false, seeded: false };
    try {
        await ensureCatalogProductsTable(client);
        const countCheck = await client.execute('SELECT COUNT(*) as cnt FROM CatalogProducts;');
        const existingCount = Number(countCheck.rows[0]?.cnt ?? 0);
        if (existingCount > 0) {
            return { ok: true, seeded: false };
        }

        // Insert individually with INSERT OR IGNORE so each request stays tiny (<1MB) and idempotent
        for (const p of products) {
            const manifest = computeImageManifest(p.id, p.image_url);
            await client.execute({
                sql: `
                    INSERT OR IGNORE INTO CatalogProducts (
                        id, name, description, price, image_url, image_manifest,
                        categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                        type_color, genero, modelo, cinta, stock, disponible, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);
                `,
                args: [
                    String(p.id),
                    String(p.name || ''),
                    String(p.description || ''),
                    Number(p.price) || 0,
                    String(p.image_url || ''),
                    manifest,
                    String(p.categoria_slug || ''),
                    p.subcategoria_id !== undefined && p.subcategoria_id !== null ? Number(p.subcategoria_id) : null,
                    p.subcategoria_nombre ?? null,
                    p.subcategoria_especial ?? null,
                    p.type_color ?? null,
                    p.genero ?? null,
                    p.modelo ?? null,
                    p.cinta ?? null,
                    p.stock !== undefined && p.stock !== null ? Number(p.stock) : null,
                    p.disponible === false ? 0 : 1,
                ]
            });
        }
        return { ok: true, seeded: true };
    } catch (err) {
        console.error('Error seeding CatalogProducts in Turso:', err);
        return { ok: false, seeded: false };
    }
}

/**
 * Lightweight list query: returns `image_manifest` (tiny URLs) instead of megabytes of base64.
 * Supports optional filtering by `categoria_slug` so category pages only fetch their own section.
 */
export async function listCatalogProductsLight(
    categoriaSlug?: string
): Promise<{ ok: boolean; products: CatalogProductRecord[] }> {
    const client = getTursoClient();
    if (!client) return { ok: false, products: [] };
    try {
        await ensureCatalogProductsTable(client);
        const baseSql = `
            SELECT
                id, name, description, price,
                CASE WHEN image_manifest IS NOT NULL AND image_manifest != '' THEN image_manifest ELSE image_url END as image_url,
                categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                type_color, genero, modelo, cinta, stock, disponible
            FROM CatalogProducts
        `;
        const res = categoriaSlug
            ? await client.execute({
                  sql: `${baseSql} WHERE categoria_slug = ?;`,
                  args: [categoriaSlug]
              })
            : await client.execute(`${baseSql};`);

        return {
            ok: true,
            products: res.rows.map((r) => mapCatalogRow(r as Record<string, any>))
        };
    } catch (err) {
        console.error('Error listing CatalogProducts from Turso:', err);
        return { ok: false, products: [] };
    }
}

export async function getCatalogProductLightById(id: string): Promise<CatalogProductRecord | null> {
    const client = getTursoClient();
    if (!client) return null;
    try {
        await ensureCatalogProductsTable(client);
        const res = await client.execute({
            sql: `
                SELECT
                    id, name, description, price,
                    CASE WHEN image_manifest IS NOT NULL AND image_manifest != '' THEN image_manifest ELSE image_url END as image_url,
                    categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                    type_color, genero, modelo, cinta, stock, disponible
                FROM CatalogProducts
                WHERE id = ?;
            `,
            args: [String(id)]
        });
        if (res.rows.length === 0) return null;
        return mapCatalogRow(res.rows[0] as Record<string, any>);
    } catch (err) {
        console.error(`Error fetching product "${id}" from Turso:`, err);
        return null;
    }
}

/**
 * Fetches ONLY ONE product's raw `image_url` column (for /api/product-image/[id]/[index]).
 */
export async function getCatalogProductRawImageUrl(id: string): Promise<string | null> {
    const client = getTursoClient();
    if (!client) return null;
    try {
        await ensureCatalogProductsTable(client);
        const res = await client.execute({
            sql: 'SELECT image_url FROM CatalogProducts WHERE id = ?;',
            args: [String(id)]
        });
        if (res.rows.length === 0) return null;
        return String(res.rows[0].image_url || '');
    } catch (err) {
        console.error(`Error fetching raw image for product "${id}" from Turso:`, err);
        return null;
    }
}

/**
 * Atomic single-row INSERT for creating a new product.
 * Cannot touch or overwrite any other product in the database.
 */
export async function insertCatalogProduct(product: CatalogProductRecord): Promise<CatalogProductRecord> {
    const client = getTursoClient();
    if (!client) {
        throw new Error('Base de datos Turso no configurada.');
    }
    await ensureCatalogProductsTable(client);
    const manifest = computeImageManifest(product.id, product.image_url);
    await client.execute({
        sql: `
            INSERT OR REPLACE INTO CatalogProducts (
                id, name, description, price, image_url, image_manifest,
                categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                type_color, genero, modelo, cinta, stock, disponible, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);
        `,
        args: [
            String(product.id),
            String(product.name || ''),
            String(product.description || ''),
            Number(product.price) || 0,
            String(product.image_url || ''),
            manifest,
            String(product.categoria_slug || ''),
            product.subcategoria_id !== undefined && product.subcategoria_id !== null ? Number(product.subcategoria_id) : null,
            product.subcategoria_nombre ?? null,
            product.subcategoria_especial ?? null,
            product.type_color ?? null,
            product.genero ?? null,
            product.modelo ?? null,
            product.cinta ?? null,
            product.stock !== undefined && product.stock !== null ? Number(product.stock) : null,
            product.disponible === false ? 0 : 1,
        ]
    });
    return {
        ...product,
        image_url: manifest || product.image_url
    };
}

/**
 * Atomic single-row UPDATE for editing one product.
 * Resolves any `/api/product-image/<id>/<idx>` references back to stored raw base64 images
 * so unchanged photos are preserved without re-uploading megabytes.
 * Cannot touch or overwrite any other product in the database.
 */
export async function updateCatalogProductRow(
    id: string,
    updates: Partial<CatalogProductRecord>
): Promise<CatalogProductRecord | null> {
    const client = getTursoClient();
    if (!client) {
        throw new Error('Base de datos Turso no configurada.');
    }
    await ensureCatalogProductsTable(client);
    const existingRes = await client.execute({
        sql: 'SELECT * FROM CatalogProducts WHERE id = ?;',
        args: [String(id)]
    });
    if (existingRes.rows.length === 0) return null;

    const existing = mapCatalogRow(existingRes.rows[0] as Record<string, any>);
    // Auto-archive previous version before applying any update
    await archiveProductRow(client, existing, 'before_update');
    const nextRawImageUrl =
        updates.image_url !== undefined
            ? resolveIncomingImageUrl(String(id), existing.image_url, String(updates.image_url || ''))
            : existing.image_url;

    const merged: CatalogProductRecord = {
        ...existing,
        ...updates,
        id: String(id),
        image_url: nextRawImageUrl,
    };

    if ('subcategoria_id' in updates && (!updates.subcategoria_id || Number(updates.subcategoria_id) <= 0)) {
        delete merged.subcategoria_id;
        delete merged.subcategoria_nombre;
    }

    const nextManifest = computeImageManifest(String(id), merged.image_url);

    await client.execute({
        sql: `
            UPDATE CatalogProducts SET
                name = ?,
                description = ?,
                price = ?,
                image_url = ?,
                image_manifest = ?,
                categoria_slug = ?,
                subcategoria_id = ?,
                subcategoria_nombre = ?,
                subcategoria_especial = ?,
                type_color = ?,
                genero = ?,
                modelo = ?,
                cinta = ?,
                stock = ?,
                disponible = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?;
        `,
        args: [
            String(merged.name || ''),
            String(merged.description || ''),
            Number(merged.price) || 0,
            String(merged.image_url || ''),
            nextManifest,
            String(merged.categoria_slug || ''),
            merged.subcategoria_id !== undefined && merged.subcategoria_id !== null ? Number(merged.subcategoria_id) : null,
            merged.subcategoria_nombre ?? null,
            merged.subcategoria_especial ?? null,
            merged.type_color ?? null,
            merged.genero ?? null,
            merged.modelo ?? null,
            merged.cinta ?? null,
            merged.stock !== undefined && merged.stock !== null ? Number(merged.stock) : null,
            merged.disponible === false ? 0 : 1,
            String(id),
        ]
    });

    return {
        ...merged,
        image_url: nextManifest || merged.image_url
    };
}

/**
 * Atomic single-row DELETE for removing one product.
 */
export async function deleteCatalogProductRow(id: string): Promise<boolean> {
    const client = getTursoClient();
    if (!client) {
        throw new Error('Base de datos Turso no configurada.');
    }
    await ensureCatalogProductsTable(client);
    // Auto-archive product before deleting so it can always be restored in 1 click
    const existingRes = await client.execute({
        sql: 'SELECT * FROM CatalogProducts WHERE id = ?;',
        args: [String(id)]
    });
    if (existingRes.rows.length > 0) {
        const existing = mapCatalogRow(existingRes.rows[0] as Record<string, any>);
        await archiveProductRow(client, existing, 'before_delete');
    }
    const res = await client.execute({
        sql: 'DELETE FROM CatalogProducts WHERE id = ?;',
        args: [String(id)]
    });
    return (res.rowsAffected ?? 0) > 0;
}

export async function updateCatalogSubcategoryNameInTurso(
    categoriaSlug: string,
    subcategoriaId: number,
    newName: string
): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await ensureCatalogProductsTable(client);
    await client.execute({
        sql: `
            UPDATE CatalogProducts
            SET subcategoria_nombre = ?, updated_at = CURRENT_TIMESTAMP
            WHERE categoria_slug = ? AND subcategoria_id = ?;
        `,
        args: [newName, categoriaSlug, Number(subcategoriaId)]
    });
}

export async function clearCatalogSubcategoryInTurso(
    categoriaSlug: string,
    subcategoriaId: number
): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await ensureCatalogProductsTable(client);
    await client.execute({
        sql: `
            UPDATE CatalogProducts
            SET subcategoria_id = NULL, subcategoria_nombre = NULL, updated_at = CURRENT_TIMESTAMP
            WHERE categoria_slug = ? AND subcategoria_id = ?;
        `,
        args: [categoriaSlug, Number(subcategoriaId)]
    });
}

let cachedOriginalProductImages: Record<string, string> | null = null;

export async function getOriginalTursoProductImages(): Promise<Record<string, string>> {
    if (cachedOriginalProductImages) return cachedOriginalProductImages;
    const client = getTursoClient();
    if (!client) return {};
    try {
        const res = await client.execute("SELECT id, name, model, image_url FROM Products WHERE image_url IS NOT NULL;");
        const map: Record<string, string> = {};
        for (const r of res.rows) {
            const img = String(r.image_url || '');
            if (img && !img.includes('/cat_')) {
                map[`id_${r.id}`] = img;
                const cleanName = String(r.name || '').toLowerCase().trim();
                const cleanModel = String(r.model || '').toLowerCase().trim();
                map[`name_${cleanName}`] = img;
                if (cleanModel && cleanModel !== 'null') {
                    map[`name_${cleanName}_${cleanModel}`] = img;
                }
            }
        }
        cachedOriginalProductImages = map;
        return map;
    } catch (err) {
        console.error('Error fetching original Turso images:', err);
        return {};
    }
}
