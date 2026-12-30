import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getHomeConfig, saveHomeConfig, HomeConfig } from '@/lib/homeConfig';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    try {
        const config = await getHomeConfig(false);
        return NextResponse.json(
            { config },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error) {
        console.error('Error fetching home config:', error);
        return NextResponse.json(
            { error: 'Error al cargar la configuración de inicio.' },
            { status: 500 }
        );
    }
}

export async function PUT(req: NextRequest) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
        }

        const body = (await req.json()) as Partial<HomeConfig>;
        const updated = await saveHomeConfig(body);
        return NextResponse.json({ success: true, config: updated });
    } catch (error) {
        console.error('Error saving home config:', error);
        return NextResponse.json(
            { error: 'Error al guardar la configuración de inicio.' },
            { status: 500 }
        );
    }
}
