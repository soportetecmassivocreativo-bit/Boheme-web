'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    Wrench,
    Clock,
    MessageCircle,
    ShieldCheck,
    AlertTriangle,
    ArrowRight,
} from 'lucide-react';
import type { MaintenanceConfig } from '@/lib/maintenance';
import CartDrawer from './CartDrawer';
import WhatsAppButton from './WhatsAppButton';
import { BOHEME_INSTAGRAM_URL, BOHEME_INSTAGRAM_HANDLE } from './InstagramInviteBanner';

interface MaintenanceGuardProps {
    initialMaintenance: MaintenanceConfig;
    initialCanBypass: boolean;
    environmentLabel: string;
    children: React.ReactNode;
}

const WHATSAPP_NUMBER = '584121409976';

export default function MaintenanceGuard({
    initialMaintenance,
    initialCanBypass,
    environmentLabel,
    children,
}: MaintenanceGuardProps) {
    const pathname = usePathname();
    const [maintenance, setMaintenance] = useState<MaintenanceConfig>(initialMaintenance);
    const [canBypass, setCanBypass] = useState<boolean>(initialCanBypass);
    const [envLabel, setEnvLabel] = useState<string>(environmentLabel);

    const isAdminRoute = Boolean(pathname && pathname.startsWith('/admin'));

    useEffect(() => {
        setMaintenance(initialMaintenance);
        setCanBypass(initialCanBypass);
        setEnvLabel(environmentLabel);
    }, [initialMaintenance, initialCanBypass, environmentLabel]);

    useEffect(() => {
        let active = true;
        async function refreshStatus() {
            try {
                const res = await fetch('/api/maintenance', { cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                if (!active) return;
                if (data.maintenance) setMaintenance(data.maintenance);
                if (typeof data.canBypass === 'boolean') setCanBypass(data.canBypass);
                if (data.environment) setEnvLabel(data.environment);
            } catch {
                // Keep initial SSR status on transient error
            }
        }

        const handleUpdated = (e: Event) => {
            const custom = e as CustomEvent<MaintenanceConfig>;
            if (active && custom.detail) {
                setMaintenance(custom.detail);
            } else if (active) {
                refreshStatus();
            }
        };
        window.addEventListener('boheme:maintenance-updated', handleUpdated);
        return () => {
            active = false;
            window.removeEventListener('boheme:maintenance-updated', handleUpdated);
        };
    }, []);

    // Never block /admin or /admin/login
    if (isAdminRoute) {
        return <>{children}</>;
    }

    // Storefront blocked for public visitors and non-authorized users when maintenance is enabled
    if (maintenance.enabled && !canBypass) {
        return (
            <div className="min-h-screen w-full relative overflow-hidden bg-[#FFF9F5] flex flex-col items-center justify-center p-4 sm:p-6">
                {/* Soft artisan background & ambient glows */}
                <div className="absolute inset-0 bg-checkered-peach opacity-45 pointer-events-none" />
                <div
                    aria-hidden="true"
                    className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#FFC99C]/45 blur-3xl pointer-events-none"
                />
                <div
                    aria-hidden="true"
                    className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#D86A33]/15 blur-3xl pointer-events-none"
                />

                <div className="relative z-10 w-full max-w-xl">
                    {/* Logo */}
                    <div className="flex justify-center mb-6">
                        <img
                            src="/logo-wine.png"
                            alt="BOHEME"
                            className="w-40 sm:w-48 h-auto object-contain drop-shadow-sm"
                        />
                    </div>

                    {/* Main Maintenance Card */}
                    <div className="bg-white rounded-[2rem] border-2 border-[#FFC99C] shadow-2xl shadow-[#5F2142]/10 p-6 sm:p-10 text-center space-y-6">
                        {/* Icon & Status Pill */}
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-16 h-16 rounded-2xl bg-[#FFF4EB] border-2 border-dashed border-[#D86A33] text-[#D86A33] flex items-center justify-center shadow-sm">
                                <Wrench size={30} />
                            </div>
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF4EB] border border-[#FFC99C] text-[#5F2142] text-[11px] font-black uppercase tracking-widest">
                                <span className="w-2 h-2 rounded-full bg-[#D86A33] animate-pulse" />
                                Sitio en Mantenimiento
                            </span>
                        </div>

                        {/* Title & Custom Explanatory Message */}
                        <div className="space-y-3">
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#5F2142] tracking-tight leading-tight">
                                {maintenance.title || 'Estamos en mantenimiento'}
                            </h1>
                            <p className="text-sm sm:text-base text-gray-600 leading-relaxed whitespace-pre-line max-w-md mx-auto">
                                {maintenance.message ||
                                    'Estamos realizando mejoras en nuestra tienda para ofrecerte una mejor experiencia. Volveremos muy pronto.'}
                            </p>
                        </div>

                        {/* Estimated Return Pill (optional) */}
                        {maintenance.estimatedReturn && maintenance.estimatedReturn.trim() && (
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FFF9F5] border border-[#FFC99C] text-xs sm:text-sm font-bold text-[#5F2142]">
                                <Clock size={16} className="text-[#D86A33] shrink-0" />
                                <span>{maintenance.estimatedReturn}</span>
                            </div>
                        )}

                        {/* Contact CTAs: WhatsApp & Official Instagram */}
                        <div className="pt-2 flex flex-col items-center gap-2.5">
                            <p className="text-xs text-gray-500 font-medium">
                                ¿Necesitas atención o quieres ver nuestras novedades mientras volvemos?
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2.5">
                                {maintenance.showWhatsappContact && (
                                    <a
                                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                                            '¡Hola BOHEME! Vi que la tienda está en mantenimiento y quería hacer una consulta.'
                                        )}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs sm:text-sm font-black shadow-lg shadow-[#25D366]/25 transition-all hover:-translate-y-0.5"
                                    >
                                        <MessageCircle size={16} />
                                        <span>WhatsApp</span>
                                    </a>
                                )}
                                <a
                                    href={BOHEME_INSTAGRAM_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#5F2142] via-[#8134AF] to-[#D86A33] hover:opacity-95 text-white text-xs sm:text-sm font-black shadow-lg shadow-[#5F2142]/20 transition-all hover:-translate-y-0.5"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                                    </svg>
                                    <span>{BOHEME_INSTAGRAM_HANDLE}</span>
                                </a>
                            </div>
                        </div>

                        {/* Discrete Authorized Admin Access Link */}
                        <div className="pt-5 border-t border-[#FFC99C]/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                            <span className="text-gray-400 font-medium">
                                © {new Date().getFullYear()} BOHEME • Gracias por tu paciencia
                            </span>
                            <Link
                                href="/admin/login"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF9F5] hover:bg-[#5F2142] text-[#5F2142] hover:text-white border border-[#FFC99C] hover:border-[#5F2142] font-extrabold text-[11px] transition-all"
                            >
                                <ShieldCheck size={13} className="text-[#D86A33]" />
                                <span>Acceso autorizado</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Normal storefront view (plus active maintenance notice bar if authorized admin is bypassing)
    return (
        <>
            {children}
            <CartDrawer />
            <WhatsAppButton />

            {maintenance.enabled && canBypass && (
                <div className="fixed bottom-4 left-4 z-50 max-w-md bg-[#5F2142] text-white border-2 border-[#FFC99C] rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#D86A33] text-white flex items-center justify-center shrink-0">
                        <AlertTriangle size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-black uppercase tracking-wider text-[#FFC99C]">
                            Modo Mantenimiento ACTIVO • {envLabel}
                        </div>
                        <p className="text-[11px] text-white/85 leading-snug">
                            Los clientes ven el aviso de mantenimiento. Tú ves la tienda por tener autorización.
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#D86A33] hover:bg-[#c25925] text-white text-[11px] font-black transition-colors"
                    >
                        <span>Admin</span>
                        <ArrowRight size={12} />
                    </Link>
                </div>
            )}
        </>
    );
}
