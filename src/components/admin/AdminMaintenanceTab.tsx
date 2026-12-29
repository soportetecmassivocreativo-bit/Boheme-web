'use client';

import { useState, useEffect } from 'react';
import {
    Wrench,
    ShieldAlert,
    ShieldCheck,
    Check,
    AlertCircle,
    Clock,
    MessageCircle,
    RefreshCw,
    Power,
    Users,
    Eye,
    Sparkles,
    Lock,
} from 'lucide-react';
import type { AdminUser } from '@/lib/settings';
import {
    MaintenanceConfig,
    DEFAULT_MAINTENANCE_CONFIG,
    hasMaintenanceAuthorization,
} from '@/lib/maintenance';

interface AdminMaintenanceTabProps {
    isDark: boolean;
    isAuthorized: boolean;
    users: AdminUser[];
    onOpenUsersConfig: () => void;
    onStatusChange?: (enabled: boolean) => void;
}

const MESSAGE_PRESETS = [
    {
        label: 'Actualización de catálogo',
        title: 'Estamos actualizando nuestro catálogo',
        message:
            'En este momento estamos cargando nuevos diseños, precios y fotografías en nuestra tienda. Estaremos de vuelta en unos minutos con todas las novedades.',
        estimatedReturn: 'Volvemos en aproximadamente 30 minutos',
    },
    {
        label: 'Mejoras técnicas',
        title: 'Estamos mejorando tu experiencia',
        message:
            'Estamos realizando labores de mantenimiento técnico para que puedas navegar y realizar tus pedidos de forma más rápida y segura. ¡Gracias por tu paciencia!',
        estimatedReturn: 'Regresamos muy pronto',
    },
    {
        label: 'Mantenimiento programado',
        title: 'Mantenimiento programado en curso',
        message:
            'Nuestra tienda se encuentra temporalmente en mantenimiento programado mientras realizamos ajustes internos. Si necesitas atención urgente, puedes escribirnos directamente por WhatsApp.',
        estimatedReturn: 'Horario estimado: hoy mismo',
    },
];

export default function AdminMaintenanceTab({
    isDark,
    isAuthorized,
    users,
    onOpenUsersConfig,
    onStatusChange,
}: AdminMaintenanceTabProps) {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [environment, setEnvironment] = useState<string>('DESARROLLO (DEV)');
    const [isProduction, setIsProduction] = useState<boolean>(false);

    const [enabled, setEnabled] = useState<boolean>(false);
    const [title, setTitle] = useState<string>(DEFAULT_MAINTENANCE_CONFIG.title);
    const [message, setMessage] = useState<string>(DEFAULT_MAINTENANCE_CONFIG.message);
    const [estimatedReturn, setEstimatedReturn] = useState<string>('');
    const [showWhatsappContact, setShowWhatsappContact] = useState<boolean>(true);
    const [updatedBy, setUpdatedBy] = useState<string | undefined>(undefined);
    const [updatedAt, setUpdatedAt] = useState<string | undefined>(undefined);

    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const loadMaintenance = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/maintenance', { cache: 'no-store' });
            const data = await res.json();
            if (data.environment) setEnvironment(data.environment);
            if (typeof data.isProduction === 'boolean') setIsProduction(data.isProduction);
            if (data.maintenance) {
                const m = data.maintenance as MaintenanceConfig;
                setEnabled(Boolean(m.enabled));
                setTitle(m.title || DEFAULT_MAINTENANCE_CONFIG.title);
                setMessage(m.message || DEFAULT_MAINTENANCE_CONFIG.message);
                setEstimatedReturn(m.estimatedReturn || '');
                setShowWhatsappContact(m.showWhatsappContact !== false);
                setUpdatedBy(m.updatedBy);
                setUpdatedAt(m.updatedAt);
                onStatusChange?.(Boolean(m.enabled));
            }
        } catch {
            setFeedback({ type: 'error', text: 'No se pudo consultar el estado de mantenimiento.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMaintenance();
    }, []);

    const saveConfig = async (overrideEnabled?: boolean) => {
        const nextEnabled = overrideEnabled !== undefined ? overrideEnabled : enabled;
        if (!title.trim() || !message.trim()) {
            setFeedback({
                type: 'error',
                text: 'El título y el mensaje explicativo para los usuarios son obligatorios.',
            });
            return;
        }

        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch('/api/maintenance', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    enabled: nextEnabled,
                    title: title.trim(),
                    message: message.trim(),
                    estimatedReturn: estimatedReturn.trim(),
                    showWhatsappContact,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'No se pudo guardar el modo mantenimiento.');
            }

            if (data.maintenance) {
                const m = data.maintenance as MaintenanceConfig;
                setEnabled(Boolean(m.enabled));
                setTitle(m.title);
                setMessage(m.message);
                setEstimatedReturn(m.estimatedReturn || '');
                setShowWhatsappContact(m.showWhatsappContact !== false);
                setUpdatedBy(m.updatedBy);
                setUpdatedAt(m.updatedAt);
                onStatusChange?.(Boolean(m.enabled));

                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('boheme:maintenance-updated', { detail: m }));
                }
            }

            setFeedback({
                type: 'success',
                text: nextEnabled
                    ? `Modo Mantenimiento ACTIVADO en ${environment}. Solo los administradores autorizados pueden ver la tienda.`
                    : `Modo Mantenimiento DESACTIVADO en ${environment}. La tienda está abierta para todos los usuarios.`,
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err instanceof Error ? err.message : 'Error al guardar la configuración.',
            });
        } finally {
            setSaving(false);
        }
    };

    const bgCard = isDark ? 'bg-[#1b1016]' : 'bg-white';
    const bgSub = isDark ? 'bg-[#25151e]' : 'bg-[#FFF9F5]';
    const borderDef = isDark ? 'border-white/10' : 'border-[#FFC99C]/70';
    const textPrimary = isDark ? 'text-white' : 'text-[#5F2142]';
    const textMuted = isDark ? 'text-gray-400' : 'text-gray-600';
    const inputClass = isDark
        ? 'w-full px-3.5 py-2.5 rounded-xl bg-[#120b0f] border border-white/15 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#D86A33]'
        : 'w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:border-[#D86A33]';

    if (!isAuthorized) {
        return (
            <div className={`max-w-xl mx-auto mt-10 p-8 rounded-3xl ${bgCard} border ${borderDef} text-center space-y-4 shadow-sm`}>
                <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 flex items-center justify-center mx-auto">
                    <Lock size={28} />
                </div>
                <h2 className={`text-xl font-black ${textPrimary}`}>
                    Acceso Restringido a Mantenimiento
                </h2>
                <p className={`text-sm ${textMuted}`}>
                    Tu usuario no cuenta con autorización para gestionar el modo mantenimiento ni ingresar a la tienda durante mantenimientos activos. Solicita este permiso a un administrador autorizado.
                </p>
            </div>
        );
    }

    const authorizedUsers = users.filter((u) => hasMaintenanceAuthorization(u));

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#D86A33]">
                            <Wrench size={14} />
                            <span>Control de Mantenimiento</span>
                        </span>
                        <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                isProduction
                                    ? 'bg-[#5F2142] text-[#FFC99C]'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                        >
                            Entorno: {environment}
                        </span>
                    </div>
                    <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${textPrimary}`}>
                        Modo Mantenimiento
                    </h1>
                    <p className={`text-xs sm:text-sm ${textMuted} max-w-2xl`}>
                        Al activarlo, los visitantes verán tu mensaje explicativo de mantenimiento. Únicamente los usuarios administradores con autorización podrán entrar a la tienda y gestionar esta sección.
                    </p>
                </div>

                {/* Status & Master Switch */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={loadMaintenance}
                        disabled={loading}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border ${borderDef} text-xs font-bold ${textPrimary} hover:border-[#D86A33] cursor-pointer`}
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        <span>Sincronizar</span>
                    </button>

                    <button
                        type="button"
                        disabled={saving || loading}
                        onClick={() => saveConfig(!enabled)}
                        className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-black shadow-lg transition-all cursor-pointer disabled:opacity-50 ${
                            enabled
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25'
                                : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/25'
                        }`}
                    >
                        <Power size={16} />
                        <span>
                            {saving
                                ? 'Aplicando...'
                                : enabled
                                    ? 'Desactivar Mantenimiento (Abrir Tienda)'
                                    : 'Activar Mantenimiento'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Live Status Pill Strip */}
            <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    enabled
                        ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                }`}
            >
                <div className="flex items-center gap-3">
                    {enabled ? (
                        <ShieldAlert size={20} className="text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                        <ShieldCheck size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    <div className="text-xs sm:text-sm">
                        <strong className="font-black">
                            {enabled
                                ? `MANTENIMIENTO ACTIVO EN ${environment}`
                                : `TIENDA EN LÍNEA EN ${environment}`}
                        </strong>
                        <span className="block text-[11px] opacity-80">
                            {enabled
                                ? 'Los usuarios públicos ven el aviso explicativo. Solo los administradores autorizados pueden navegar en la tienda.'
                                : 'Todos los clientes pueden ver el catálogo y comprar normalmente. Cada entorno (DEV y Producción) controla su propio mantenimiento de forma independiente.'}
                        </span>
                    </div>
                </div>
                {updatedBy && updatedAt && new Date(updatedAt).getFullYear() > 2000 && (
                    <div className="text-[11px] font-bold opacity-75 shrink-0">
                        Último cambio: {updatedBy} •{' '}
                        {new Date(updatedAt).toLocaleString('es-VE', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                        })}
                    </div>
                )}
            </div>

            {/* Feedback Toast */}
            {feedback && (
                <div
                    className={`px-4 py-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
                        feedback.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-300'
                    }`}
                >
                    {feedback.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{feedback.text}</span>
                </div>
            )}

            {/* Main 2-Column Workspace: Editor (Left) + Live Preview (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Message Editor & Authorized Users */}
                <div className="lg:col-span-7 space-y-6">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveConfig();
                        }}
                        className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-5`}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-white/10">
                            <h2 className={`text-base font-black ${textPrimary}`}>
                                Mensaje para los Usuarios
                            </h2>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {MESSAGE_PRESETS.map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => {
                                            setTitle(preset.title);
                                            setMessage(preset.message);
                                            setEstimatedReturn(preset.estimatedReturn);
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${borderDef} ${textPrimary} hover:border-[#D86A33] cursor-pointer`}
                                    >
                                        <Sparkles size={10} className="text-[#D86A33]" />
                                        <span>{preset.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                Título del Aviso *
                            </label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Ej. Estamos en mantenimiento"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                Mensaje Explicativo para los Usuarios *
                            </label>
                            <textarea
                                rows={4}
                                required
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Explica a los clientes el motivo del mantenimiento y cuándo volverá la tienda..."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                Tiempo o Fecha Estimada de Regreso (Opcional)
                            </label>
                            <input
                                type="text"
                                value={estimatedReturn}
                                onChange={(e) => setEstimatedReturn(e.target.value)}
                                placeholder="Ej. Volveremos hoy a las 4:00 PM"
                                className={inputClass}
                            />
                        </div>

                        <label className={`flex items-center gap-3 p-3.5 rounded-2xl border ${borderDef} ${bgSub} cursor-pointer`}>
                            <input
                                type="checkbox"
                                checked={showWhatsappContact}
                                onChange={(e) => setShowWhatsappContact(e.target.checked)}
                                className="w-4 h-4 rounded text-[#D86A33] focus:ring-[#D86A33]"
                            />
                            <div className="text-xs">
                                <span className={`block font-black ${textPrimary}`}>
                                    Mostrar botón de WhatsApp en la pantalla de mantenimiento
                                </span>
                                <span className={textMuted}>
                                    Permite que los clientes puedan escribirte directamente si tienen alguna duda.
                                </span>
                            </div>
                        </label>

                        <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[#D86A33] hover:bg-[#c25925] disabled:opacity-50 text-white text-xs sm:text-sm font-black shadow-md shadow-[#D86A33]/25 cursor-pointer"
                            >
                                {saving ? (
                                    <>
                                        <RefreshCw size={15} className="animate-spin" />
                                        <span>Guardando...</span>
                                    </>
                                ) : (
                                    <>
                                        <Check size={15} />
                                        <span>Guardar Mensaje</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Authorized Admin Users List */}
                    <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Users size={16} className="text-[#D86A33]" />
                                <h3 className={`text-sm sm:text-base font-black ${textPrimary}`}>
                                    Usuarios Autorizados para Mantenimiento ({authorizedUsers.length})
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={onOpenUsersConfig}
                                className="px-3.5 py-1.5 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black cursor-pointer"
                            >
                                Gestionar permisos →
                            </button>
                        </div>

                        <p className={`text-xs ${textMuted}`}>
                            Solo estos usuarios administradores tienen acceso a esta sección y pueden ingresar a la tienda mientras el mantenimiento esté activo. Puedes activar o revocar este permiso en <strong>Configuraciones → Usuarios</strong>.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {authorizedUsers.map((u) => (
                                <div
                                    key={u.id}
                                    className={`p-3 rounded-2xl ${bgSub} border ${borderDef} flex items-center justify-between gap-2`}
                                >
                                    <div className="min-w-0">
                                        <div className={`text-xs font-black truncate ${textPrimary}`}>
                                            {u.nombre}
                                        </div>
                                        <div className={`text-[11px] truncate ${textMuted}`}>
                                            {u.email}
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-black shrink-0">
                                        ✓ Autorizado
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Live Preview of Maintenance Page */}
                <div className="lg:col-span-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#D86A33]">
                        <Eye size={14} />
                        <span>Vista Previa (Lo que verán los usuarios)</span>
                    </div>

                    <div className="rounded-3xl border-2 border-dashed border-[#FFC99C] bg-[#FFF9F5] p-5 sm:p-6 shadow-sm">
                        <div className="flex justify-center mb-4">
                            <img
                                src="/logo-wine.png"
                                alt="BOHEME"
                                className="w-28 h-auto object-contain"
                            />
                        </div>

                        <div className="bg-white rounded-3xl border border-[#FFC99C] shadow-lg p-6 text-center space-y-4">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-2xl bg-[#FFF4EB] border-2 border-dashed border-[#D86A33] text-[#D86A33] flex items-center justify-center">
                                    <Wrench size={22} />
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4EB] border border-[#FFC99C] text-[#5F2142] text-[10px] font-black uppercase tracking-wider">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D86A33]" />
                                    Sitio en Mantenimiento
                                </span>
                            </div>

                            <div className="space-y-2">
                                <h4 className="text-lg sm:text-xl font-black text-[#5F2142] leading-tight">
                                    {title || 'Estamos en mantenimiento'}
                                </h4>
                                <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                                    {message || 'Mensaje explicativo para los usuarios...'}
                                </p>
                            </div>

                            {estimatedReturn.trim() && (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FFC99C] text-[11px] font-bold text-[#5F2142]">
                                    <Clock size={13} className="text-[#D86A33]" />
                                    <span>{estimatedReturn}</span>
                                </div>
                            )}

                            {showWhatsappContact && (
                                <div className="pt-1">
                                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366] text-white text-[11px] font-black shadow-sm">
                                        <MessageCircle size={13} />
                                        <span>Escríbenos por WhatsApp</span>
                                    </span>
                                </div>
                            )}

                            <div className="pt-3 border-t border-[#FFC99C]/40 flex items-center justify-between text-[10px] text-gray-400">
                                <span>© BOHEME</span>
                                <span className="inline-flex items-center gap-1 font-bold text-[#5F2142]">
                                    <ShieldCheck size={11} className="text-[#D86A33]" />
                                    Acceso autorizado
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
