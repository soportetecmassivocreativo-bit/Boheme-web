import { NextRequest, NextResponse } from 'next/server';
import { getCatalogProductRawImageUrl, isTursoConfigured } from '@/lib/turso';
import { fetchProductById, syncProductsFromTurso } from '@/lib/db';
import { parseImages } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ id: string; index: string }> }
) {
    try {
        const { id, index } = await context.params;
        const imgIdx = Math.max(0, parseInt(index, 10) || 0);

        let rawImageUrl: string | null = null;
        if (isTursoConfigured()) {
            // Fast 1-row SQL query for ONLY this product's image_url
            rawImageUrl = await getCatalogProductRawImageUrl(id);
            if (rawImageUrl === null) {
                // Ensure initial one-time migration has run if CatalogProducts was brand new
                await syncProductsFromTurso(false);
                rawImageUrl = await getCatalogProductRawImageUrl(id);
            }
        } else {
            const product = await fetchProductById(id);
            rawImageUrl = product?.image_url || null;
        }

        if (!rawImageUrl) {
            return NextResponse.redirect(new URL('/cat_accesorios.png', req.url));
        }

        const imgs = parseImages(rawImageUrl);
        const target = imgs[imgIdx] || imgs[0];
        if (!target) {
            return NextResponse.redirect(new URL('/cat_accesorios.png', req.url));
        }

        // If base64 Data URL, stream raw binary with aggressive CDN & browser caching
        const match = target.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        if (match) {
            const mime = match[1];
            const buffer = Buffer.from(match[2], 'base64');
            return new NextResponse(buffer, {
                status: 200,
                headers: {
                    'Content-Type': mime,
                    'Content-Length': String(buffer.length),
                    'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
                },
            });
        }

        // External or local static URL -> redirect cleanly
        if (target.startsWith('http://') || target.startsWith('https://')) {
            return NextResponse.redirect(target);
        }
        return NextResponse.redirect(new URL(target.startsWith('/') ? target : `/${target}`, req.url));
    } catch (error) {
        console.error('Error serving product image:', error);
        return NextResponse.redirect(new URL('/cat_accesorios.png', req.url));
    }
}
