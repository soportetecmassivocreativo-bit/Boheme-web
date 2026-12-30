'use client';

import Link from 'next/link';
import { Heart, ArrowUpRight } from 'lucide-react';
import type { CategoryInfo } from '@/lib/db';
import { useSections } from '@/lib/useSections';

interface HomeCatalogSectionProps {
    initialSections?: CategoryInfo[];
}

export default function HomeCatalogSection({ initialSections }: HomeCatalogSectionProps) {
    const liveSections = useSections(initialSections);
    const sections = liveSections.length > 0 ? liveSections : (initialSections || []);

    const gridLayoutClass =
        sections.length === 5
            ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6'
            : sections.length === 6
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6'
                : 'flex flex-wrap justify-center gap-5 sm:gap-6';

    const cardWidthClass =
        sections.length === 5 || sections.length === 6
            ? ''
            : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] xl:w-[calc(25%-18px)]';

    return (
        <section id="favoritos-boheme" className="pt-8 pb-6 md:pt-10 md:pb-8 bg-white relative overflow-hidden scroll-mt-20">
            {/* Background ambient accents */}
            <div className="absolute top-1/3 left-10 w-72 h-72 bg-[#FFC99C]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#D86A33]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Header: "✦ Colección Boheme" */}
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#FFC99C]/60">
                    <div className="flex items-center gap-3">
                        <span className="text-[#D86A33] text-2xl sm:text-3xl animate-spin-slow">✦</span>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#5F2142] tracking-tight">
                            Colección Boheme
                        </h2>
                    </div>
                </div>

                {/* Dynamic Auto-Adaptive Cards Grid */}
                <div className={gridLayoutClass}>
                    {sections.map((sec, idx) => {
                        const isOrange = idx % 2 === 0;
                        const tagStyle = isOrange
                            ? 'bg-white border border-[#D86A33] text-[#D86A33]'
                            : 'bg-white border border-[#5F2142] text-[#5F2142]';
                        const buttonColor = isOrange
                            ? 'bg-[#D86A33] text-white hover:bg-[#c25925]'
                            : 'bg-[#5F2142] text-white hover:bg-[#43142e]';

                        return (
                            <Link
                                key={sec.id}
                                href={`/categorias/${sec.id}`}
                                className={`group relative rounded-[2rem] p-4 sm:p-5 bg-[#FFF9F5] border-2 border-[#FFC99C]/60 hover:border-[#D86A33] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between ${cardWidthClass}`}
                            >
                                {/* Top Tag & Heart */}
                                <div className="flex items-center justify-between mb-3 z-10">
                                    <span className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${tagStyle} shadow-2xs`}>
                                        {sec.tag || `★ ${sec.navLabel || sec.title}`}
                                    </span>
                                    <span className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center text-[#5F2142]/60 group-hover:text-[#D86A33] transition-colors shadow-2xs">
                                        <Heart size={15} className="group-hover:fill-[#D86A33]" />
                                    </span>
                                </div>

                                {/* Product / Category Image Container */}
                                <div className="aspect-square rounded-2xl bg-white overflow-hidden relative mb-4 flex items-center justify-center border border-[#FFC99C]/40 shadow-inner">
                                    <img
                                        src={sec.image || '/cat_accesorios.png'}
                                        alt={sec.title}
                                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-108"
                                    />
                                </div>

                                {/* Bottom Info Row */}
                                <div className="pt-1">
                                    <h3 className="font-black text-base sm:text-lg text-[#5F2142] group-hover:text-[#D86A33] transition-colors line-clamp-1">
                                        {sec.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-gray-500 line-clamp-1 mb-3 font-medium">
                                        {sec.subtitle || 'Diseños exclusivos Boheme'}
                                    </p>

                                    <div className="flex items-center justify-between pt-2.5 border-t border-[#FFC99C]/40">
                                        <span className="text-sm sm:text-base font-black text-[#D86A33]">
                                            {sec.priceNote || 'Explorar'}
                                        </span>
                                        <div className={`w-9 h-9 rounded-full ${buttonColor} flex items-center justify-center group-hover:scale-110 transition-all shadow-sm`}>
                                            <ArrowUpRight size={17} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
