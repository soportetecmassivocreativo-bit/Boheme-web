import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
    ClientShowcaseItem,
    getClientShowcaseItems,
    saveClientShowcaseItems,
} from '@/lib/clients';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function sanitizeClientPayload(body: Record<string, unknown>, existing?: ClientShowcaseItem): ClientShowcaseItem {
    const clientName = String(body.clientName ?? existing?.clientName ?? '').trim();
    const specialty = String(body.specialty ?? existing?.specialty ?? 'Profesional de la Salud').trim();
    const location = String(body.location ?? existing?.location ?? 'Venezuela').trim();
    const photoSrc = String(body.photoSrc ?? existing?.photoSrc ?? '/cat_gorros.png').trim();
    const quote = String(body.quote ?? existing?.quote ?? '').trim();
    const rawRating = Number(body.rating ?? existing?.rating ?? 5);
    const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;

    const rawProduct = (body.product && typeof body.product === 'object'
        ? body.product
        : {}) as Record<string, unknown>;

    const productName = String(rawProduct.name ?? existing?.product?.name ?? 'Producto Boheme').trim();
    const categoryLabel = String(rawProduct.categoryLabel ?? existing?.product?.categoryLabel ?? 'Catálogo').trim();
    const price = String(rawProduct.price ?? existing?.product?.price ?? 'Ver catálogo').trim();
    const href = String(rawProduct.href ?? existing?.product?.href ?? '/categorias/gorros').trim() || '/categorias/gorros';
    const imageSrc = String(rawProduct.imageSrc ?? existing?.product?.imageSrc ?? photoSrc).trim() || photoSrc;
    const productId = rawProduct.productId !== undefined
        ? String(rawProduct.productId)
        : existing?.product?.productId;

    return {
        id: existing?.id || `cliente-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        clientName,
        specialty,
        location,
        photoSrc,
        photoAlt: String(body.photoAlt ?? `${clientName} luciendo ${productName} de BOHEME`).trim(),
        quote,
        rating,
        product: {
            ...(productId ? { productId } : {}),
            name: productName,
            categoryLabel,
            price,
            href,
            imageSrc,
        },
        createdAt: existing?.createdAt || new Date().toISOString(),
    };
}

export async function GET() {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }
        const clients = await getClientShowcaseItems();
        return NextResponse.json(
            { clients },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error) {
        console.error('Error reading admin client showcase:', error);
        return NextResponse.json(
            { error: 'Error al cargar los clientes.' },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const body = (await req.json()) as Record<string, unknown>;
        const clientName = String(body.clientName || '').trim();
        const photoSrc = String(body.photoSrc || '').trim();

        if (!clientName) {
            return NextResponse.json(
                { error: 'El nombre del cliente es obligatorio.' },
                { status: 400 }
            );
        }
        if (!photoSrc) {
            return NextResponse.json(
                { error: 'La fotografía del cliente es obligatoria.' },
                { status: 400 }
            );
        }

        const current = await getClientShowcaseItems();
        const newItem = sanitizeClientPayload(body);
        const position = body.position === 'end' ? 'end' : 'start';
        const updated = position === 'end' ? [...current, newItem] : [newItem, ...current];

        const saved = await saveClientShowcaseItems(updated);
        if (!saved && process.env.VERCEL) {
            return NextResponse.json(
                { error: 'No se pudo guardar en la base de datos.' },
                { status: 500 }
            );
        }

        return NextResponse.json({ client: newItem, clients: updated }, { status: 201 });
    } catch (error) {
        console.error('Error creating client showcase item:', error);
        return NextResponse.json(
            { error: 'Error al agregar el cliente.' },
            { status: 500 }
        );
    }
}

export async function PUT(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const body = (await req.json()) as Record<string, unknown>;
        const current = await getClientShowcaseItems();

        // Support reordering by passing { orderedIds: string[] }
        if (Array.isArray(body.orderedIds)) {
            const orderedIds = body.orderedIds.map(String);
            const byId = new Map(current.map((item) => [item.id, item]));
            const reordered: ClientShowcaseItem[] = [];
            for (const id of orderedIds) {
                const found = byId.get(id);
                if (found) {
                    reordered.push(found);
                    byId.delete(id);
                }
            }
            // Append any remaining items so nothing is ever lost
            for (const leftover of byId.values()) {
                reordered.push(leftover);
            }

            await saveClientShowcaseItems(reordered);
            return NextResponse.json({ clients: reordered });
        }

        const id = String(body.id || '').trim();
        if (!id) {
            return NextResponse.json({ error: 'ID del cliente requerido.' }, { status: 400 });
        }

        const idx = current.findIndex((c) => c.id === id);
        if (idx === -1) {
            return NextResponse.json({ error: 'Cliente no encontrado.' }, { status: 404 });
        }

        const updatedItem = sanitizeClientPayload(body, current[idx]);
        if (!updatedItem.clientName) {
            return NextResponse.json(
                { error: 'El nombre del cliente es obligatorio.' },
                { status: 400 }
            );
        }

        const updated = [...current];
        updated[idx] = updatedItem;

        await saveClientShowcaseItems(updated);
        return NextResponse.json({ client: updatedItem, clients: updated });
    } catch (error) {
        console.error('Error updating client showcase item:', error);
        return NextResponse.json(
            { error: 'Error al actualizar el cliente.' },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        let id = req.nextUrl.searchParams.get('id') || '';
        if (!id) {
            try {
                const body = (await req.json()) as Record<string, unknown>;
                id = String(body.id || '').trim();
            } catch {
                // No body provided
            }
        }

        if (!id) {
            return NextResponse.json({ error: 'ID del cliente requerido.' }, { status: 400 });
        }

        const current = await getClientShowcaseItems();
        const updated = current.filter((c) => c.id !== id);
        await saveClientShowcaseItems(updated);

        return NextResponse.json({ deleted: id, clients: updated });
    } catch (error) {
        console.error('Error deleting client showcase item:', error);
        return NextResponse.json(
            { error: 'Error al eliminar el cliente.' },
            { status: 500 }
        );
    }
}
