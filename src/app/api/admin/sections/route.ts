import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
    CATEGORIES,
    createSection,
    deleteSection,
    getOrderedSections,
    reorderSections,
    syncCategoriesFromTurso,
    updateSection
} from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }
        await syncCategoriesFromTurso(true);
        return NextResponse.json(
            { sections: getOrderedSections(), categories: CATEGORIES },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error) {
        console.error('Error fetching admin sections:', error);
        return NextResponse.json({ error: 'Error al obtener las secciones.' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const body = (await req.json()) as Record<string, unknown>;
        const title = String(body.title || '').trim();
        if (!title) {
            return NextResponse.json(
                { error: 'El nombre de la sección es obligatorio.' },
                { status: 400 }
            );
        }

        const created = await createSection({
            title,
            navLabel: body.navLabel !== undefined ? String(body.navLabel) : undefined,
            description: body.description !== undefined ? String(body.description) : undefined,
            subtitle: body.subtitle !== undefined ? String(body.subtitle) : undefined,
            tag: body.tag !== undefined ? String(body.tag) : undefined,
            priceNote: body.priceNote !== undefined ? String(body.priceNote) : undefined,
            icon: body.icon !== undefined ? String(body.icon) : undefined,
            image: body.image !== undefined ? String(body.image) : undefined,
        });

        if (!created) {
            return NextResponse.json(
                { error: 'No se pudo crear la sección.' },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { section: created, sections: getOrderedSections(), categories: CATEGORIES },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating section:', error);
        return NextResponse.json({ error: 'Error al crear la sección.' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        const body = (await req.json()) as Record<string, unknown>;

        if (Array.isArray(body.orderedSlugs)) {
            const sections = await reorderSections(body.orderedSlugs.map(String));
            return NextResponse.json({ sections, categories: CATEGORIES });
        }

        const slug = String(body.slug || body.id || '').trim();
        if (!slug) {
            return NextResponse.json({ error: 'Identificador de sección requerido.' }, { status: 400 });
        }

        const updated = await updateSection(slug, {
            title: body.title !== undefined ? String(body.title) : undefined,
            navLabel: body.navLabel !== undefined ? String(body.navLabel) : undefined,
            description: body.description !== undefined ? String(body.description) : undefined,
            subtitle: body.subtitle !== undefined ? String(body.subtitle) : undefined,
            tag: body.tag !== undefined ? String(body.tag) : undefined,
            priceNote: body.priceNote !== undefined ? String(body.priceNote) : undefined,
            icon: body.icon !== undefined ? String(body.icon) : undefined,
            image: body.image !== undefined ? String(body.image) : undefined,
        });

        if (!updated) {
            return NextResponse.json(
                { error: 'Sección no encontrada o nombre inválido.' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            section: updated,
            sections: getOrderedSections(),
            categories: CATEGORIES
        });
    } catch (error) {
        console.error('Error updating section:', error);
        return NextResponse.json({ error: 'Error al actualizar la sección.' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }

        let slug = req.nextUrl.searchParams.get('slug') || '';
        if (!slug) {
            try {
                const body = (await req.json()) as Record<string, unknown>;
                slug = String(body.slug || body.id || '').trim();
            } catch {}
        }

        if (!slug) {
            return NextResponse.json({ error: 'Identificador de sección requerido.' }, { status: 400 });
        }

        const result = await deleteSection(slug);
        if (!result.deleted) {
            return NextResponse.json(
                { error: result.error || 'No se pudo eliminar la sección.' },
                { status: 400 }
            );
        }

        return NextResponse.json({
            deleted: slug,
            sections: getOrderedSections(),
            categories: CATEGORIES
        });
    } catch (error) {
        console.error('Error deleting section:', error);
        return NextResponse.json({ error: 'Error al eliminar la sección.' }, { status: 500 });
    }
}
