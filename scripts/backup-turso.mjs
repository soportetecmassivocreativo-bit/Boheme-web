import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';

const rootDir = process.cwd();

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

const client = createClient({ url, authToken });

async function readAppState(key) {
    try {
        const res = await client.execute({ sql: 'SELECT value FROM AppState WHERE key = ?;', args: [key] });
        if (!res.rows.length) return null;
        return JSON.parse(String(res.rows[0].value));
    } catch {
        return null;
    }
}

async function run() {
    const countRes = await client.execute('SELECT COUNT(*) as cnt FROM CatalogProducts;');
    const total = Number(countRes.rows[0]?.cnt ?? 0);
    console.log(`Respaldando ${total} productos desde CatalogProducts...`);

    const products = [];
    const batchSize = 10;
    for (let offset = 0; offset < total; offset += batchSize) {
        const res = await client.execute({
            sql: `
                SELECT id, name, description, price, image_url,
                       categoria_slug, subcategoria_id, subcategoria_nombre, subcategoria_especial,
                       type_color, genero, modelo, cinta, stock, disponible
                FROM CatalogProducts
                ORDER BY categoria_slug, name, id
                LIMIT ? OFFSET ?;
            `,
            args: [batchSize, offset],
        });
        for (const r of res.rows) {
            products.push({
                id: String(r.id),
                name: String(r.name || ''),
                description: String(r.description || ''),
                price: Number(r.price) || 0,
                image_url: String(r.image_url || ''),
                categoria_slug: String(r.categoria_slug || ''),
                ...(r.subcategoria_id !== null && r.subcategoria_id !== undefined ? { subcategoria_id: Number(r.subcategoria_id) } : {}),
                ...(r.subcategoria_nombre ? { subcategoria_nombre: String(r.subcategoria_nombre) } : {}),
                ...(r.subcategoria_especial ? { subcategoria_especial: String(r.subcategoria_especial) } : {}),
                ...(r.type_color ? { type_color: String(r.type_color) } : {}),
                ...(r.genero ? { genero: String(r.genero) } : {}),
                ...(r.modelo ? { modelo: String(r.modelo) } : {}),
                ...(r.cinta ? { cinta: String(r.cinta) } : {}),
                ...(r.stock !== null && r.stock !== undefined ? { stock: Number(r.stock) } : {}),
                disponible: r.disponible !== 0,
            });
        }
        process.stdout.write(`  Descargados ${Math.min(offset + batchSize, total)}/${total}\r`);
    }
    console.log('');

    const [categories, siteSettings, homeConfig, clients, ordersProd, ordersDev, maintenanceProd, maintenanceDev] =
        await Promise.all([
            readAppState('boheme_categories'),
            readAppState('boheme_site_settings'),
            readAppState('boheme_home_config'),
            readAppState('boheme_client_showcase'),
            readAppState('boheme_orders_prod'),
            readAppState('boheme_orders_dev'),
            readAppState('boheme_maintenance_prod'),
            readAppState('boheme_maintenance_dev'),
        ]);

    const backup = {
        version: 2,
        brand: 'BOHEME',
        exportedAt: new Date().toISOString(),
        totalProducts: products.length,
        categories,
        siteSettings,
        homeConfig,
        clients,
        ordersProd: ordersProd || [],
        ordersDev: ordersDev || [],
        maintenanceProd,
        maintenanceDev,
        products,
    };

    const backupDir = path.join(rootDir, 'backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const filename = `boheme-respaldo-completo-${stamp}.json`;
    const outPath = path.join(backupDir, filename);
    const serialized = JSON.stringify(backup);
    fs.writeFileSync(outPath, serialized, 'utf8');

    // Also update last backup metadata in Turso
    await client.execute({
        sql: `
            INSERT INTO AppState (key, value, updated_at)
            VALUES ('boheme_backup_meta', ?, CURRENT_TIMESTAMP)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP;
        `,
        args: [
            JSON.stringify({
                lastBackupAt: backup.exportedAt,
                lastBackupBy: 'Respaldo Local (npm run backup)',
                lastProductCount: products.length,
            }),
        ],
    });

    const byCat = {};
    for (const p of products) byCat[p.categoria_slug] = (byCat[p.categoria_slug] || 0) + 1;
    const sizeMb = (Buffer.byteLength(serialized, 'utf8') / (1024 * 1024)).toFixed(2);
    console.log(`✓ Respaldo completo guardado en: ${outPath}`);
    console.log(`  Tamaño: ${sizeMb} MB | Total productos: ${products.length}`);
    console.log('  Por sección:', byCat);
}

run().catch((err) => {
    console.error('Error generando respaldo:', err);
    process.exit(1);
});
