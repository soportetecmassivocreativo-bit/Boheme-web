import { NextResponse } from 'next/server';
import { getClientShowcaseItems } from '@/lib/clients';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        const clients = await getClientShowcaseItems();
        return NextResponse.json(
            { clients },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error) {
        console.error('Error fetching client showcase:', error);
        return NextResponse.json(
            { error: 'Error al obtener la galería de clientes.' },
            { status: 500 }
        );
    }
}
