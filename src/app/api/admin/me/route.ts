import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getSiteSettings } from '@/lib/settings';
import { hasMaintenanceAuthorization } from '@/lib/maintenance';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
    const session = await getAdminSession();
    if (!session) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }
    const settings = await getSiteSettings();
    const matched = (settings.usuarios || []).find(
        u => (session.id && u.id === session.id) || u.email.trim().toLowerCase() === session.email.trim().toLowerCase()
    );

    if (matched) {
        return NextResponse.json(
            {
                authenticated: true,
                user: {
                    id: matched.id,
                    email: matched.email,
                    role: 'admin',
                    userRole: matched.rol,
                    name: matched.nombre,
                    puedeMantenimiento: hasMaintenanceAuthorization(matched)
                }
            },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    }

    return NextResponse.json(
        {
            authenticated: true,
            user: {
                ...session,
                puedeMantenimiento: false
            }
        },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
}
