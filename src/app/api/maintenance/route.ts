import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getSiteSettings, AdminUser } from '@/lib/settings';
import {
    getMaintenanceConfig,
    saveMaintenanceConfig,
    hasMaintenanceAuthorization,
    MAINTENANCE_ENV_LABEL,
    IS_MAINTENANCE_PRODUCTION,
} from '@/lib/maintenance';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function resolveAuthenticatedMaintenanceUser(): Promise<{
    authenticated: boolean;
    authorized: boolean;
    user: AdminUser | null;
    fallbackName?: string;
}> {
    const session = await getAdminSession();
    if (!session) {
        return { authenticated: false, authorized: false, user: null };
    }

    const settings = await getSiteSettings();
    const matched = (settings.usuarios || []).find(
        (u) =>
            (session.id && u.id === session.id) ||
            u.email.trim().toLowerCase() === session.email.trim().toLowerCase()
    );

    if (matched) {
        return {
            authenticated: true,
            authorized: hasMaintenanceAuthorization(matched),
            user: matched,
        };
    }

    // Session exists but user was deleted from settings -> revoke bypass/access
    return { authenticated: true, authorized: false, user: null, fallbackName: session.name };
}

export async function GET() {
    try {
        const [maintenance, authInfo] = await Promise.all([
            getMaintenanceConfig(true),
            resolveAuthenticatedMaintenanceUser(),
        ]);

        return NextResponse.json(
            {
                maintenance,
                environment: MAINTENANCE_ENV_LABEL,
                isProduction: IS_MAINTENANCE_PRODUCTION,
                canBypass: authInfo.authorized,
                authenticated: authInfo.authenticated,
                currentUserName: authInfo.user?.nombre || null,
            },
            { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
    } catch (error) {
        console.error('Error fetching maintenance config:', error);
        return NextResponse.json(
            { error: 'Error al consultar el estado de mantenimiento.' },
            { status: 500 }
        );
    }
}

export async function PUT(req: NextRequest) {
    try {
        const authInfo = await resolveAuthenticatedMaintenanceUser();
        if (!authInfo.authenticated) {
            return NextResponse.json(
                { error: 'Debes iniciar sesión como administrador.' },
                { status: 401 }
            );
        }
        if (!authInfo.authorized || !authInfo.user) {
            return NextResponse.json(
                {
                    error: 'No tienes autorización para gestionar el modo mantenimiento. Solicita este permiso a un administrador autorizado.',
                },
                { status: 403 }
            );
        }

        const body = (await req.json()) as Record<string, unknown>;
        const updated = await saveMaintenanceConfig(
            {
                enabled: typeof body.enabled === 'boolean' ? body.enabled : undefined,
                title: body.title !== undefined ? String(body.title) : undefined,
                message: body.message !== undefined ? String(body.message) : undefined,
                estimatedReturn:
                    body.estimatedReturn !== undefined ? String(body.estimatedReturn) : undefined,
                showWhatsappContact:
                    typeof body.showWhatsappContact === 'boolean'
                        ? body.showWhatsappContact
                        : undefined,
            },
            `${authInfo.user.nombre} (${authInfo.user.email})`
        );

        return NextResponse.json({
            success: true,
            maintenance: updated,
            environment: MAINTENANCE_ENV_LABEL,
            isProduction: IS_MAINTENANCE_PRODUCTION,
        });
    } catch (error) {
        console.error('Error saving maintenance config:', error);
        return NextResponse.json(
            { error: 'Error al guardar la configuración de mantenimiento.' },
            { status: 500 }
        );
    }
}
