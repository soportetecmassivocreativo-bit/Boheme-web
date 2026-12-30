'use client';

import { ArrowUpRight } from 'lucide-react';

export const BOHEME_INSTAGRAM_URL = 'https://www.instagram.com/boheme_creaciones/';
export const BOHEME_INSTAGRAM_HANDLE = '@boheme_creaciones';

interface InstagramInviteBannerProps {
    variant?: 'banner' | 'strip';
    sectionTitle?: string;
}

function InstagramGlyph({ size = 20 }: { size?: number }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
    );
}

export default function InstagramInviteBanner({
    variant = 'banner',
    sectionTitle,
}: InstagramInviteBannerProps) {
    if (variant === 'strip') {
        return (
            <div className="mt-10 sm:mt-12 rounded-3xl bg-gradient-to-r from-[#FFF9F5] via-[#FFF4EB] to-[#FFF9F5] border-2 border-dashed border-[#FFC99C] p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shrink-0 shadow-md">
                            <InstagramGlyph size={24} />
                        </div>
                        <div className="space-y-0.5">
                            <div className="text-[11px] font-black uppercase tracking-widest text-[#D86A33]">
                                Síguenos en Instagram • {BOHEME_INSTAGRAM_HANDLE}
                            </div>
                            <h3 className="text-base sm:text-lg font-black text-[#5F2142] leading-snug">
                                {sectionTitle
                                    ? `¿Quieres ver más diseños y novedades de ${sectionTitle}?`
                                    : '¿Quieres ver más diseños, entregas reales y novedades?'}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 font-medium">
                                Visita nuestro Instagram para descubrir nuevos estampados, lanzamientos y fotos de nuestra comunidad.
                            </p>
                        </div>
                    </div>

                    <a
                        href={BOHEME_INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#5F2142] via-[#8134AF] to-[#D86A33] hover:opacity-95 text-white text-xs sm:text-sm font-black shadow-lg shadow-[#5F2142]/20 transition-all hover:-translate-y-0.5 shrink-0"
                    >
                        <InstagramGlyph size={16} />
                        <span>Visitar Instagram</span>
                        <ArrowUpRight size={15} />
                    </a>
                </div>
            </div>
        );
    }

    return (
        <section className="py-6 md:py-8 bg-white">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#5F2142] via-[#75264f] to-[#D86A33] p-6 sm:p-8 lg:p-10 text-white shadow-xl">
                    {/* Ambient decorative blurs */}
                    <div
                        aria-hidden="true"
                        className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#FFC99C]/25 blur-3xl pointer-events-none"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none"
                    />

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
                        <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-5">
                            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-sm flex items-center justify-center text-[#FFC99C] shrink-0 shadow-lg">
                                <InstagramGlyph size={30} />
                            </div>
                            <div className="space-y-1">
                                <span className="inline-block text-[11px] font-black uppercase tracking-widest text-[#FFC99C]">
                                    ✦ Comunidad en Instagram • {BOHEME_INSTAGRAM_HANDLE}
                                </span>
                                <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-tight">
                                    ¡Visita nuestro Instagram y descubre todo lo nuevo!
                                </h2>
                                <p className="text-xs sm:text-sm md:text-base text-white/85 max-w-2xl font-normal">
                                    Compartimos nuevos estampados, productos personalizados, entregas reales y sorpresas para tu jornada diaria.
                                </p>
                            </div>
                        </div>

                        <a
                            href={BOHEME_INSTAGRAM_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-white hover:bg-[#FFF4EB] text-[#5F2142] text-xs sm:text-sm font-black shadow-xl transition-all hover:scale-105 shrink-0"
                        >
                            <InstagramGlyph size={17} />
                            <span>Seguir a {BOHEME_INSTAGRAM_HANDLE}</span>
                            <ArrowUpRight size={16} className="text-[#D86A33]" />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
