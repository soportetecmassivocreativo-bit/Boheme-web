import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';

const rootDir = process.cwd();
const backupFileArg = process.argv[2];

if (!backupFileArg) {
    console.error('Uso: npm run restore -- backups/boheme-respaldo-completo-YYYY-MM-DD_HHMM.json');
    process.exit(1);
}

function loadEnv() {
    for (const file of ['.env.local', '.env']) {
        const full = path.join(rootDir, file);
        if (!fs.existsSync(full)) continue;
        for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
            const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
            if (m && !process.env[m[1]]) {
                let v = m[2].trim();
                if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
                    v = v.slice(1, -1);
                }
                process.env[m[1]] = v;
            }
        }
    }
}

loadEnv();

const url = process.env.DATABASE_URL;
const authToken = process.env.DATABASE_AUTH_TOKEN;

if (!url || !authToken) {
    console.error('Error: DATABASE_URL y DATABASE_AUTH_TOKEN son requeridos en .env.local');
    process.exit(1);
}

const fullPath = path.isAbsolute(backupFileArg) ? backupFileArg : path.join(rootDir, backupFileArg);
if (!fs.existsSync(fullPath)) {
    console.error('No se encontró el archivo de respaldo:', fullPath);
    process.exit(1);
}

const client = createClient({ url, authToken });

function quickHash(str) {
    let h = 2166136261;
    const len = str.length;
    const step = Math.max(1, Math.floor(len / 64));
    for (let i = 0; i < len; i += step) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return `${len.toString(36)}_${(h >>> 0).toString(36)}`;
}

function computeManifest(id, raw) {
    const clean = String(raw || '').trim();
    if (!clean) return '';
    let imgs = [clean];
    if (clean.startsWith('[')) {
        try {
            const p = JSON.parse(clean);
            if (Array.isArray(p)) imgs = p.map((x) => String(x || '').trim()).filter(Boolean);
        } catch {}
    }
    const mapped = imgs.map((img, idx) =>
        img.startsWith('data:image/')
            ? `/api/product-image/${encodeURIComponent(id)}/${idx}?v=${quickHash(img)}`
            : img
    );
    return mapped.length === 1 ? mapped[0] : JSON.stringify(mapped);
}

async function upsertState(key, value) {
    if (value === null || value === undefined) return;
    await client.execute({
        sql: `
            INSERT INTO AppState (key, value, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP;
        `,
        args: [key, JSON.stringify(value)],
    });
}

async function run() {
    const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const products = Array.isArray(data.products) ? data.products : [];
    console.log(`Restaurando respaldo (${data.exportedAt || 'sin fecha'}) con ${products.length} productos...`);

    let count = 0;
    for (const p of products) {
        const id = String(p.id);
        const imgUrl = String(p.image_url || '');
        const manifest = computeManifest(id, imgUrl);
        await client.execute({
            sql: `
                INSERT OR REPLACE INTO CatalogProducts (
                    id, name, description, price, image_url, image_manifest,
                    categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                    type_color, genero, modelo, cinta, stock, disponible, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);
            `,
            args: [
                id,
                String(p.name || ''),
                String(p.description || ''),
                Number(p.price) || 0,
                imgUrl,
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
            ],
        });
        count++;
        if (count % 25 === 0 || count === products.length) {
            console.log(`  Restaurados ${count}/${products.length}...`);
        }
    }

    if (data.categories) await upsertState('boheme_categories', data.categories);
    if (data.siteSettings) await upsertState('boheme_site_settings', data.siteSettings);
    if (data.homeConfig) await upsertState('boheme_home_config', data.homeConfig);
    if (data.clients) await upsertState('boheme_client_showcase', data.clients);
    if (Array.isArray(data.ordersProd)) await upsertState('boheme_orders_prod', data.ordersProd);
    if (Array.isArray(data.ordersDev)) await upsertState('boheme_orders_dev', data.ordersDev);

    console.log('✓ Restauración completa finalizada.');
}

run().catch((err) => {
    console.error('Error restaurando respaldo:', err);
    process.exit(1);
});
