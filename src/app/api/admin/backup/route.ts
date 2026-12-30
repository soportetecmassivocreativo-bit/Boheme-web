import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
    getAppStateStrict,
    setAppState,
    listCatalogProductsLight,
    getCatalogProductsBatchFull,
    listRecentArchivedProducts,
    restoreArchivedProduct,
    insertCatalogProduct,
    type CatalogProductRecord,
} from '@/lib/turso';
import { invalidateProductsCache, ensureCatalogProductsTableSeeded } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface BackupMetaRecord {
    lastBackupAt?: string;
    lastBackupBy?: string;
    lastProductCount?: number;
}

export async function GET(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
        }

        await ensureCatalogProductsTableSeeded();

        const { searchParams } = new URL(request.url);
        const mode = searchParams.get('mode') || 'summary';

        if (mode === 'product-batch') {
            const offset = Math.max(0, parseInt(searchParams.get('offset') || '0', 10) || 0);
            const limit = Math.min(10, Math.max(1, parseInt(searchParams.get('limit') || '4', 10) || 4));
            const { products, total } = await getCatalogProductsBatchFull(offset, limit);
            return NextResponse.json({
                success: true,
                products,
                total,
                offset,
                limit,
                hasMore: offset + products.length < total,
            });
        }

        if (mode === 'meta') {
            const [catsRes, settingsRes, homeRes, clientsRes, ordersProdRes, ordersDevRes, lightRes] =
                await Promise.all([
                    getAppStateStrict<any>('boheme_categories'),
                    getAppStateStrict<any>('boheme_site_settings'),
                    getAppStateStrict<any>('boheme_home_config'),
                    getAppStateStrict<any>('boheme_client_showcase'),
                    getAppStateStrict<any>('boheme_orders_prod'),
                    getAppStateStrict<any>('boheme_orders_dev'),
                    listCatalogProductsLight(),
                ]);

            const totalProducts = lightRes.ok ? lightRes.products.length : 0;

            await setAppState<BackupMetaRecord>('boheme_backup_meta', {
                lastBackupAt: new Date().toISOString(),
                lastBackupBy: session.name || session.email,
                lastProductCount: totalProducts,
            });

            return NextResponse.json({
                success: true,
                version: 2,
                exportedAt: new Date().toISOString(),
                exportedBy: session.email,
                totalProducts,
                categories: catsRes.ok && catsRes.found ? catsRes.value : null,
                siteSettings: settingsRes.ok && settingsRes.found ? settingsRes.value : null,
                homeConfig: homeRes.ok && homeRes.found ? homeRes.value : null,
                clients: clientsRes.ok && clientsRes.found ? clientsRes.value : null,
                ordersProd: ordersProdRes.ok && ordersProdRes.found ? ordersProdRes.value : [],
                ordersDev: ordersDevRes.ok && ordersDevRes.found ? ordersDevRes.value : [],
            });
        }

        // Default: summary
        const [lightRes, archive, metaRes, catsRes, ordersProdRes, ordersDevRes] = await Promise.all([
            listCatalogProductsLight(),
            listRecentArchivedProducts(40),
            getAppStateStrict<BackupMetaRecord>('boheme_backup_meta'),
            getAppStateStrict<Record<string, any>>('boheme_categories'),
            getAppStateStrict<any[]>('boheme_orders_prod'),
            getAppStateStrict<any[]>('boheme_orders_dev'),
        ]);

        const byCategory: Record<string, number> = {};
        if (lightRes.ok) {
            for (const p of lightRes.products) {
                byCategory[p.categoria_slug] = (byCategory[p.categoria_slug] || 0) + 1;
            }
        }

        return NextResponse.json({
            success: true,
            storageMode: 'atomic_row_per_product',
            totalProducts: lightRes.ok ? lightRes.products.length : 0,
            byCategory,
            recentArchive: archive,
            backupMeta: metaRes.ok && metaRes.found ? metaRes.value : null,
            counts: {
                sections: catsRes.ok && catsRes.found && catsRes.value ? Object.keys(catsRes.value).length : 0,
                ordersProd: ordersProdRes.ok && ordersProdRes.found && Array.isArray(ordersProdRes.value) ? ordersProdRes.value.length : 0,
                ordersDev: ordersDevRes.ok && ordersDevRes.found && Array.isArray(ordersDevRes.value) ? ordersDevRes.value.length : 0,
            },
        });
    } catch (error: any) {
        return NextResponse.json(
            { error: 'Error al consultar respaldos: ' + (error?.message || 'Error interno') },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
        }

        const body = await request.json();
        const action = String(body?.action || '');

        if (action === 'restore-archive') {
            const archiveId = Number(body?.archiveId);
            if (!archiveId || isNaN(archiveId)) {
                return NextResponse.json({ error: 'ID de versión inválido.' }, { status: 400 });
            }
            const restored = await restoreArchivedProduct(archiveId);
            if (!restored) {
                return NextResponse.json({ error: 'No se encontró esa versión en el historial.' }, { status: 404 });
            }
            invalidateProductsCache();
            return NextResponse.json({ success: true, product: restored });
        }

        if (action === 'restore-products-batch') {
            const products = Array.isArray(body?.products) ? (body.products as CatalogProductRecord[]) : [];
            if (products.length === 0) {
                return NextResponse.json({ error: 'Lote de productos vacío.' }, { status: 400 });
            }
            await ensureCatalogProductsTableSeeded();
            let restoredCount = 0;
            for (const p of products) {
                if (!p || !p.id || !p.name || !p.categoria_slug) continue;
                await insertCatalogProduct({
                    id: String(p.id),
                    name: String(p.name),
                    description: String(p.description || ''),
                    price: Number(p.price) || 0,
                    image_url: String(p.image_url || ''),
                    categoria_slug: String(p.categoria_slug),
                    subcategoria_id: p.subcategoria_id !== undefined && p.subcategoria_id !== null ? Number(p.subcategoria_id) : undefined,
                    subcategoria_nombre: p.subcategoria_nombre,
                    subcategoria_especial: p.subcategoria_especial,
                    type_color: p.type_color,
                    genero: p.genero,
                    modelo: p.modelo,
                    cinta: p.cinta,
                    stock: p.stock !== undefined && p.stock !== null ? Number(p.stock) : undefined,
                    disponible: p.disponible !== false,
                });
                restoredCount++;
            }
            invalidateProductsCache();
            return NextResponse.json({ success: true, restoredCount });
        }

        if (action === 'restore-meta') {
            const restoredKeys: string[] = [];
            if (body?.categories && typeof body.categories === 'object') {
                await setAppState('boheme_categories', body.categories);
                restoredKeys.push('categories');
            }
            if (body?.homeConfig && typeof body.homeConfig === 'object') {
                await setAppState('boheme_home_config', body.homeConfig);
                restoredKeys.push('homeConfig');
            }
            if (Array.isArray(body?.clients)) {
                await setAppState('boheme_client_showcase', body.clients);
                restoredKeys.push('clients');
            }
            invalidateProductsCache();
            return NextResponse.json({ success: true, restoredKeys });
        }

        return NextResponse.json({ error: 'Acción de respaldo no reconocida.' }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json(
            { error: 'Error al ejecutar restauración: ' + (error?.message || 'Error interno') },
            { status: 500 }
        );
    }
}
