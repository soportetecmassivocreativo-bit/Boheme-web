import { getAppStateStrict, setAppState } from './turso';

export interface MaintenanceConfig {
    enabled: boolean;
    title: string;
    message: string;
    estimatedReturn?: string;
    showWhatsappContact: boolean;
    updatedAt: string;
    updatedBy?: string;
}

export const IS_MAINTENANCE_PRODUCTION =
    process.env.VERCEL_ENV === 'production' ||
    process.env.BOHEME_CLEAN_PROD === 'true';

export const MAINTENANCE_ENV_LABEL = IS_MAINTENANCE_PRODUCTION
    ? 'PRODUCCIÓN'
    : 'DESARROLLO (DEV)';

export const TURSO_MAINTENANCE_KEY = IS_MAINTENANCE_PRODUCTION
    ? 'boheme_maintenance_prod'
    : 'boheme_maintenance_dev';

export const DEFAULT_MAINTENANCE_CONFIG: MaintenanceConfig = {
    enabled: false,
    title: 'Estamos en mantenimiento',
    message:
        'Estamos realizando mejoras y actualizaciones en nuestra tienda para brindarte una mejor experiencia. Volveremos muy pronto con todo nuestro catálogo disponible.',
    estimatedReturn: '',
    showWhatsappContact: true,
    updatedAt: new Date(0).toISOString(),
    updatedBy: undefined,
};

/**
 * Determine whether an admin user has authorization to access/manage Maintenance Mode
 * and enter the storefront while Maintenance Mode is active.
 */
export function hasMaintenanceAuthorization(
    user?: { rol?: string; userRole?: string; activo?: boolean; puedeMantenimiento?: boolean } | null
): boolean {
    if (!user) return false;
    if (user.activo === false) return false;
    if (typeof user.puedeMantenimiento === 'boolean') {
        return user.puedeMantenimiento;
    }
    // Backward-compatible default for legacy records without the explicit flag yet:
    // super_admin and admin (the two authorized owners) default to true; taller/facturacion default to false.
    const role = user.rol || user.userRole || '';
    return role === 'super_admin' || role === 'admin';
}

let memoryMaintenance: MaintenanceConfig = { ...DEFAULT_MAINTENANCE_CONFIG };
let lastSyncTime = 0;
const CACHE_TTL_MS = 20000;

export async function getMaintenanceConfig(force = false): Promise<MaintenanceConfig> {
    const now = Date.now();
    if (!force && lastSyncTime > 0 && now - lastSyncTime < CACHE_TTL_MS) {
        return memoryMaintenance;
    }
    try {
        const res = await getAppStateStrict<MaintenanceConfig>(TURSO_MAINTENANCE_KEY);
        if (res.ok && res.found && res.value && typeof res.value === 'object' && typeof res.value.enabled === 'boolean') {
            memoryMaintenance = {
                ...DEFAULT_MAINTENANCE_CONFIG,
                ...res.value,
            };
            lastSyncTime = now;
            return memoryMaintenance;
        }
    } catch {
        // Keep last known memory value on transient error
    }
    return memoryMaintenance;
}

export async function saveMaintenanceConfig(
    updates: Partial<MaintenanceConfig>,
    updatedBy?: string
): Promise<MaintenanceConfig> {
    const current = await getMaintenanceConfig(true);
    const next: MaintenanceConfig = {
        ...current,
        enabled: typeof updates.enabled === 'boolean' ? updates.enabled : current.enabled,
        title:
            updates.title !== undefined && String(updates.title).trim()
                ? String(updates.title).trim()
                : current.title || DEFAULT_MAINTENANCE_CONFIG.title,
        message:
            updates.message !== undefined && String(updates.message).trim()
                ? String(updates.message).trim()
                : current.message || DEFAULT_MAINTENANCE_CONFIG.message,
        estimatedReturn:
            updates.estimatedReturn !== undefined
                ? String(updates.estimatedReturn).trim()
                : current.estimatedReturn || '',
        showWhatsappContact:
            typeof updates.showWhatsappContact === 'boolean'
                ? updates.showWhatsappContact
                : current.showWhatsappContact,
        updatedAt: new Date().toISOString(),
        updatedBy: updatedBy || current.updatedBy,
    };

    memoryMaintenance = next;
    lastSyncTime = Date.now();
    await setAppState<MaintenanceConfig>(TURSO_MAINTENANCE_KEY, next);
    return next;
}
