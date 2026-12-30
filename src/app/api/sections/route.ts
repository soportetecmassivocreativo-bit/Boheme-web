import { NextResponse } from 'next/server';
import {
    CATEGORIES,
    getOrderedSections,
    syncCategoriesFromTurso
} from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        await syncCategoriesFromTurso(false);
        const sections = getOrderedSections();
        return NextResponse.json(
            { sections, categories: CATEGORIES },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error) {
        console.error('Error fetching sections:', error);
        return NextResponse.json(
            { error: 'Error al obtener las secciones.' },
            { status: 500 }
        );
    }
}
