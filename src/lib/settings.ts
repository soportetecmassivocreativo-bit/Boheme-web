import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface PagoMovilAccount {
    id: string;
    banco: string; // e.g. "Banco de Venezuela (0102)"
    telefono: string; // e.g. "0412-1409976"
    telefonoRaw: string; // e.g. "04121409976"
    cedula: string; // e.g. "V-24.354.847"
    cedulaRaw: string; // e.g. "24354847"
    titular: string; // e.g. "BOHEME"
    activo: boolean;
}

export interface BinanceAccount {
    id: string;
    email: string; // e.g. "worldglobalweb724@gmail.com"
    payId?: string;
    titular?: string;
    activo: boolean;
}

export type ExtraPaymentType = 'pago_movil' | 'transferencia' | 'binance' | 'zelle' | 'zinli' | 'paypal' | 'efectivo' | 'otro';

export interface ExtraPaymentAccount {
    id: string;
    tipo: ExtraPaymentType;
    nombreMetodo: string; // e.g. "Transferencia Banesco", "Pago Móvil Mercantil", "Zelle Corporativo"
    bancoOPlataforma: string; // e.g. "Banesco (0134)", "Zelle", "Mercantil (0105)"
    titular: string;
    cedulaORif?: string;
    telefono?: string;
    numeroCuentaOCorreo: string; // Account number, email, or phone
    tipoCuenta?: string; // e.g. "Corriente", "Ahorro", "USDT", "USD"
    moneda: 'BS' | 'USD';
    instrucciones?: string;
    activo: boolean;
}

export interface InvoiceCorrelativeSettings {
    prefijo: string; // e.g. "BHM-"
    proximoNumero: number; // e.g. 1003
    digitosMinimos: number; // e.g. 4 -> 1003 or 0005
    sufijo?: string; // optional suffix e.g. "-2026"
}

export interface PdfTemplateSettings {
    nombreEmpresa: string;
    rifEmpresa: string;
    direccionFiscal: string;
    telefonoContacto: string;
    emailContacto?: string;
    colorPrimario: string; // e.g. "#5F2142"
    colorAcento: string; // e.g. "#D86A33"
    mostrarLogo: boolean;
    mostrarTasaBcv: boolean;
    mostrarFirmas: boolean;
    mostrarSelloAgua: boolean;
    encabezadoFactura: string;
    piePaginaFactura: string;
    encabezadoReporte: string;
    piePaginaReporte: string;
    tamanoPapel: 'letter' | 'a4';
    orientacionReporte: 'portrait' | 'landscape';
}

export interface StoreGeneralSettings {
    nombreTienda: string;
    telefonoWhatsapp: string; // e.g. "584121409976"
    mensajeWhatsappIntro?: string;
    instagram?: string;
    direccionFisica?: string;
    monedaPrincipal: string; // 'USD'
    productosPorPagina?: number; // e.g. 10, 12, 20, 30, etc.
}

export type AdminUserRole = 'super_admin' | 'admin' | 'taller' | 'facturacion';

export interface AdminUser {
    id: string;
    nombre: string;
    email: string;
    password: string;
    rol: AdminUserRole;
    cargo?: string;
    telefono?: string;
    activo: boolean;
    puedeMantenimiento?: boolean;
    createdAt: string;
}

export interface SiteSettings {
    pagoMovil: PagoMovilAccount;
    binance: BinanceAccount;
    cuentasAdicionales: ExtraPaymentAccount[];
    correlativo: InvoiceCorrelativeSettings;
    pdfConfig: PdfTemplateSettings;
    tienda: StoreGeneralSettings;
    usuarios: AdminUser[];
    lastUpdated: string;
}

const IS_CLEAN_PRODUCTION =
    process.env.VERCEL_ENV === 'production' ||
    process.env.BOHEME_CLEAN_PROD === 'true';

export const DEFAULT_SETTINGS: SiteSettings = {
    pagoMovil: {
        id: 'pm-principal',
        banco: 'Banco de Venezuela (0102)',
        telefono: '0412-1409976',
        telefonoRaw: '04121409976',
        cedula: 'V-24.354.847',
        cedulaRaw: '24354847',
        titular: 'Jedidiah Oropeza',
        activo: true
    },
    binance: {
        id: 'binance-principal',
        email: 'worldglobalweb724@gmail.com',
        payId: '',
        titular: 'Angel Antequera',
        activo: true
    },
    cuentasAdicionales: [],
    correlativo: {
        prefijo: 'BHM-',
        proximoNumero: IS_CLEAN_PRODUCTION ? 1001 : 1005,
        digitosMinimos: 4,
        sufijo: ''
    },
    pdfConfig: {
        nombreEmpresa: 'BOHEME • Indumentaria & Equipos Médicos',
        rifEmpresa: 'V-24.354.847',
        direccionFiscal: 'Municipio Miranda (Coro) y Municipio Colina (La Vela), Estado Falcón, Venezuela',
        telefonoContacto: '0412-1409976',
        emailContacto: 'worldglobalweb724@gmail.com',
        colorPrimario: '#5F2142',
        colorAcento: '#D86A33',
        mostrarLogo: true,
        mostrarTasaBcv: true,
        mostrarFirmas: true,
        mostrarSelloAgua: true,
        encabezadoFactura: 'FACTURA / COMPROBANTE DE COMPRA',
        piePaginaFactura: 'Gracias por tu compra en BOHEME. Entregas locales en Municipio Miranda y Municipio Colina, y envíos nacionales garantizados.',
        encabezadoReporte: 'REPORTE OFICIAL DE GESTIÓN ADMINISTRATIVA',
        piePaginaReporte: 'Documento generado por el Panel Administrativo de BOHEME • Uso Interno y Contable.',
        tamanoPapel: 'letter',
        orientacionReporte: 'portrait'
    },
    tienda: {
        nombreTienda: 'BOHEME',
        telefonoWhatsapp: '584121409976',
        mensajeWhatsappIntro: '¡Hola! He formalizado mi pedido en la web de BOHEME.',
        instagram: '@boheme_creaciones',
        direccionFisica: 'La Vela de Coro, Estado Falcon, Venezuela.',
        monedaPrincipal: 'USD',
        productosPorPagina: 12
    },
    usuarios: [
        {
            id: 'user-cioadmin-angel',
            nombre: 'Angel Antequera',
            email: 'cioadmin@boheme.com',
            password: process.env.ADMIN_PASSWORD || 'boheme2026',
            rol: 'super_admin' as AdminUserRole,
            cargo: 'Gerencia & Administración General',
            telefono: '0412-7608158',
            activo: true,
            puedeMantenimiento: true,
            createdAt: '2026-01-01T00:00:00.000Z'
        },
        {
            id: 'user-ceoadmin-jedidiah',
            nombre: 'Jedidiah Oropeza',
            email: 'ceoadmin@boheme.com',
            password: 'Boheme2026',
            rol: 'admin' as AdminUserRole,
            cargo: 'Gerente',
            telefono: '0412-1409976',
            activo: true,
            puedeMantenimiento: true,
            createdAt: '2026-10-25T23:17:52.817Z'
        }
    ],
    lastUpdated: new Date().toISOString()
};

const SETTINGS_FILE = process.env.VERCEL
    ? path.join(os.tmpdir(), `${IS_CLEAN_PRODUCTION ? 'prod' : 'dev'}_.site_settings.json`)
    : path.join(process.cwd(), '.site_settings.json');
let memorySettings: SiteSettings = { ...DEFAULT_SETTINGS };
let settingsLoadedOnce = false;
let lastDiskCheckTime = 0;
let lastKnownMtimeMs = 0;
const DISK_CHECK_TTL_MS = 5000; // Check disk mtime at most once every 5s under high concurrency

// Serialized async write queue to prevent file lock contention when 100 users order simultaneously
let pendingWritePromise: Promise<void> | null = null;
let writeQueued = false;

function loadSettingsFromDisk(force = false): SiteSettings {
    const now = Date.now();
    if (!force && settingsLoadedOnce && (now - lastDiskCheckTime < DISK_CHECK_TTL_MS)) {
        return memorySettings;
    }
    lastDiskCheckTime = now;

    try {
        if (fs.existsSync(SETTINGS_FILE)) {
            const stat = fs.statSync(SETTINGS_FILE);
            if (!force && settingsLoadedOnce && stat.mtimeMs === lastKnownMtimeMs) {
                return memorySettings;
            }
            lastKnownMtimeMs = stat.mtimeMs;
            const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
            const parsed = JSON.parse(raw);
            if (parsed) {
                memorySettings = {
                    ...DEFAULT_SETTINGS,
                    ...parsed,
                    pagoMovil: { ...DEFAULT_SETTINGS.pagoMovil, ...(parsed.pagoMovil || {}) },
                    binance: { ...DEFAULT_SETTINGS.binance, ...(parsed.binance || {}) },
                    cuentasAdicionales: Array.isArray(parsed.cuentasAdicionales) ? parsed.cuentasAdicionales : DEFAULT_SETTINGS.cuentasAdicionales,
                    correlativo: { ...DEFAULT_SETTINGS.correlativo, ...(parsed.correlativo || {}) },
                    pdfConfig: { ...DEFAULT_SETTINGS.pdfConfig, ...(parsed.pdfConfig || {}) },
                    tienda: { ...DEFAULT_SETTINGS.tienda, ...(parsed.tienda || {}) },
                    // Use saved users as-is; don't inject defaults if admin explicitly saved a custom list
                    usuarios: Array.isArray(parsed.usuarios) && parsed.usuarios.length > 0
                        ? parsed.usuarios
                        : DEFAULT_SETTINGS.usuarios
                };
            }
        }
        settingsLoadedOnce = true;
    } catch {
        // Keep in-memory settings on transient read error
        settingsLoadedOnce = true;
    }
    return memorySettings;
}

// Initial load
loadSettingsFromDisk(true);

function scheduleSaveToDisk() {
    if (pendingWritePromise) {
        writeQueued = true;
        return;
    }

    const flush = async () => {
        try {
            const payload = JSON.stringify(memorySettings, null, 2);
            const tmpFile = `${SETTINGS_FILE}.tmp`;
            await fs.promises.writeFile(tmpFile, payload, 'utf-8');
            await fs.promises.rename(tmpFile, SETTINGS_FILE);
            try {
                const stat = await fs.promises.stat(SETTINGS_FILE);
                lastKnownMtimeMs = stat.mtimeMs;
                lastDiskCheckTime = Date.now();
            } catch {}
        } catch {
            // Fallback direct async write if rename across locks fails on Windows
            try {
                await fs.promises.writeFile(SETTINGS_FILE, JSON.stringify(memorySettings, null, 2), 'utf-8');
            } catch {}
        } finally {
            pendingWritePromise = null;
            if (writeQueued) {
                writeQueued = false;
                scheduleSaveToDisk();
            }
        }
    };

    pendingWritePromise = flush();
}

export function formatInvoiceCorrelative(correlativo: InvoiceCorrelativeSettings, numOverride?: number): string {
    const num = numOverride !== undefined ? numOverride : (correlativo.proximoNumero || 1003);
    const digits = Math.max(1, Number(correlativo.digitosMinimos) || 4);
    const padded = String(num).padStart(digits, '0');
    const prefix = correlativo.prefijo ?? 'BHM-';
    const suffix = correlativo.sufijo ?? '';
    return `${prefix}${padded}${suffix}`;
}

export function consumeNextInvoiceNumber(): string {
    loadSettingsFromDisk(false);
    const currentCorrelativo = memorySettings.correlativo || DEFAULT_SETTINGS.correlativo;
    const formatted = formatInvoiceCorrelative(currentCorrelativo);
    memorySettings = {
        ...memorySettings,
        correlativo: {
            ...currentCorrelativo,
            proximoNumero: (Number(currentCorrelativo.proximoNumero) || 1003) + 1
        },
        lastUpdated: new Date().toISOString()
    };
    scheduleSaveToDisk();
    return formatted;
}

let settingsTursoLoaded = false;
let lastSettingsTursoSync = 0;
const SETTINGS_TURSO_TTL_MS = 10000;

export async function syncSettingsFromTurso(force = false): Promise<SiteSettings> {
    const now = Date.now();
    if (!force && settingsTursoLoaded && (now - lastSettingsTursoSync < SETTINGS_TURSO_TTL_MS)) {
        return memorySettings;
    }
    try {
        const { getAppStateStrict, seedAppStateIfMissing } = await import('@/lib/turso');
        const res = await getAppStateStrict<SiteSettings>('boheme_site_settings');
        if (!res.ok) {
            // Read error -> NEVER overwrite Turso with defaults
            return memorySettings;
        }
        if (res.found && res.value && typeof res.value === 'object' && res.value.usuarios) {
            const cloudSettings = res.value;
            memorySettings = {
                ...DEFAULT_SETTINGS,
                ...cloudSettings,
                pagoMovil: { ...DEFAULT_SETTINGS.pagoMovil, ...(cloudSettings.pagoMovil || {}) },
                binance: { ...DEFAULT_SETTINGS.binance, ...(cloudSettings.binance || {}) },
                cuentasAdicionales: Array.isArray(cloudSettings.cuentasAdicionales) ? cloudSettings.cuentasAdicionales : DEFAULT_SETTINGS.cuentasAdicionales,
                correlativo: { ...DEFAULT_SETTINGS.correlativo, ...(cloudSettings.correlativo || {}) },
                pdfConfig: { ...DEFAULT_SETTINGS.pdfConfig, ...(cloudSettings.pdfConfig || {}) },
                tienda: { ...DEFAULT_SETTINGS.tienda, ...(cloudSettings.tienda || {}) },
                usuarios: Array.isArray(cloudSettings.usuarios) && cloudSettings.usuarios.length > 0
                    ? cloudSettings.usuarios
                    : DEFAULT_SETTINGS.usuarios
            };
            settingsTursoLoaded = true;
            lastSettingsTursoSync = now;
            scheduleSaveToDisk();
        } else if (!res.found) {
            // Key genuinely does not exist yet -> safe INSERT OR IGNORE seed
            await seedAppStateIfMissing('boheme_site_settings', memorySettings);
            settingsTursoLoaded = true;
            lastSettingsTursoSync = now;
        }
    } catch {
        // Fall back to memory/disk on connection glitch
    }
    return memorySettings;
}

export async function saveSettingsToTurso(): Promise<void> {
    try {
        const { setAppState } = await import('@/lib/turso');
        await setAppState('boheme_site_settings', memorySettings);
        settingsTursoLoaded = true;
        lastSettingsTursoSync = Date.now();
    } catch (err) {
        console.error('Failed to save settings to Turso:', err);
    }
}

export function getSiteSettingsSync(): SiteSettings {
    return loadSettingsFromDisk(false);
}

export async function getSiteSettings(): Promise<SiteSettings> {
    loadSettingsFromDisk(false);
    return await syncSettingsFromTurso(false);
}

export async function updateSiteSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    loadSettingsFromDisk(false);
    await syncSettingsFromTurso(true);
    const updated: SiteSettings = {
        ...memorySettings,
        ...updates,
        pagoMovil: updates.pagoMovil 
            ? { 
                ...memorySettings.pagoMovil, 
                ...updates.pagoMovil,
                telefonoRaw: updates.pagoMovil.telefono ? updates.pagoMovil.telefono.replace(/\D/g, '') : memorySettings.pagoMovil.telefonoRaw,
                cedulaRaw: updates.pagoMovil.cedula ? updates.pagoMovil.cedula.replace(/\D/g, '') : memorySettings.pagoMovil.cedulaRaw
            } 
            : memorySettings.pagoMovil,
        binance: updates.binance 
            ? { ...memorySettings.binance, ...updates.binance } 
            : memorySettings.binance,
        cuentasAdicionales: Array.isArray(updates.cuentasAdicionales)
            ? updates.cuentasAdicionales
            : memorySettings.cuentasAdicionales,
        correlativo: updates.correlativo
            ? {
                ...memorySettings.correlativo,
                ...updates.correlativo,
                proximoNumero: Math.max(1, Number(updates.correlativo.proximoNumero ?? memorySettings.correlativo.proximoNumero) || 1),
                digitosMinimos: Math.min(10, Math.max(1, Number(updates.correlativo.digitosMinimos ?? memorySettings.correlativo.digitosMinimos) || 4))
            }
            : memorySettings.correlativo,
        pdfConfig: updates.pdfConfig
            ? { ...memorySettings.pdfConfig, ...updates.pdfConfig }
            : memorySettings.pdfConfig,
        tienda: updates.tienda 
            ? { ...memorySettings.tienda, ...updates.tienda } 
            : memorySettings.tienda,
        usuarios: Array.isArray(updates.usuarios)
            ? updates.usuarios
            : memorySettings.usuarios,
        lastUpdated: new Date().toISOString()
    };

    memorySettings = updated;
    scheduleSaveToDisk();
    await saveSettingsToTurso();
    if (pendingWritePromise) {
        await pendingWritePromise;
    }
    return updated;
}
