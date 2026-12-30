'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    Camera,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
    MapPin,
    Quote,
    SlidersHorizontal,
    Star,
    X,
} from 'lucide-react';
import {
    ClientShowcaseItem,
    DEFAULT_CLIENT_SHOWCASE_ITEMS,
} from '@/lib/clients';

const WHATSAPP_SHARE_URL =
    'https://wa.me/584121409976?text=' +
    encodeURIComponent(
        '¡Hola BOHEME! Quiero compartir mi foto usando mis productos Boheme para la sección de Nuestros Clientes.'
    );

interface ClientsShowcaseSectionProps {
    initialClients?: ClientShowcaseItem[];
}

export default function ClientsShowcaseSection({ initialClients }: ClientsShowcaseSectionProps) {
    const [clients, setClients] = useState<ClientShowcaseItem[]>(
        initialClients || DEFAULT_CLIENT_SHOWCASE_ITEMS
    );
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [showAllGrid, setShowAllGrid] = useState(false);

    // Carousel scroll state (used automatically when clients.length > 4)
    const carouselRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);

    // Only fetch client-side if SSR didn't supply initialClients
    useEffect(() => {
        if (initialClients) return;
        let cancelled = false;
        async function fetchClients() {
            try {
                const res = await fetch('/api/clients', { cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                if (!cancelled && Array.isArray(data.clients)) {
                    setClients(data.clients);
                }
            } catch {
                // Keep default fallback silently
            }
        }
        fetchClients();
        return () => {
            cancelled = true;
        };
    }, [initialClients]);

    const isCarouselMode = clients.length > 4 && !showAllGrid;

    const updateCarouselControls = useCallback(() => {
        const el = carouselRef.current;
        if (!el) return;
        const maxScroll = el.scrollWidth - el.clientWidth;
        setCanScrollLeft(el.scrollLeft > 8);
        setCanScrollRight(el.scrollLeft < maxScroll - 8);

        if (el.firstElementChild) {
            const cardWidth = el.firstElementChild.getBoundingClientRect().width + 20;
            if (cardWidth > 0) {
                const idx = Math.round(el.scrollLeft / cardWidth);
                setActiveSlide(Math.max(0, Math.min(clients.length - 1, idx)));
            }
        }
    }, [clients.length]);

    useEffect(() => {
        if (!isCarouselMode) return;
        updateCarouselControls();
        window.addEventListener('resize', updateCarouselControls);
        return () => window.removeEventListener('resize', updateCarouselControls);
    }, [isCarouselMode, clients.length, updateCarouselControls]);

    const scrollCarousel = (direction: 'left' | 'right') => {
        const el = carouselRef.current;
        if (!el) return;
        const step = Math.max(el.clientWidth * 0.78, 300);
        el.scrollBy({
            left: direction === 'left' ? -step : step,
            behavior: 'smooth',
        });
    };

    const scrollToCard = (index: number) => {
        const el = carouselRef.current;
        if (!el) return;
        const child = el.children[index] as HTMLElement | undefined;
        if (child) {
            el.scrollTo({
                left: child.offsetLeft,
                behavior: 'smooth',
            });
        }
    };

    // Keyboard navigation in lightbox modal
    useEffect(() => {
        if (selectedIndex === null) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedIndex(null);
            } else if (e.key === 'ArrowRight' && clients.length > 1) {
                setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % clients.length));
            } else if (e.key === 'ArrowLeft' && clients.length > 1) {
                setSelectedIndex((prev) =>
                    prev === null ? null : (prev - 1 + clients.length) % clients.length
                );
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [selectedIndex, clients.length]);

    const selectedClient = selectedIndex !== null ? clients[selectedIndex] ?? null : null;

    // Reusable Client Card renderer
    const renderClientCard = (item: ClientShowcaseItem, idx: number, extraClassName = '') => {
        const rating = item.rating ?? 5;
        return (
            <article
                key={item.id}
                className={`group bg-white rounded-3xl border border-[#FFC99C]/70 hover:border-[#D86A33] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden ${extraClassName}`}
            >
                {/* Client Photo Slot */}
                <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`Ver detalles de ${item.clientName}`}
                    className="relative aspect-[4/5] w-full overflow-hidden bg-[#FFF4EB] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D86A33]"
                >
                    <img
                        src={item.photoSrc}
                        alt={item.photoAlt || item.clientName}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Subtle bottom scrim for client identity readability */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#43142e]/85 via-[#43142e]/35 to-transparent pt-12 pb-3.5 px-4">
                        <div className="text-white font-black text-base leading-tight">
                            {item.clientName}
                        </div>
                        <div className="flex items-center flex-wrap gap-1.5 text-[#FFC99C] text-xs font-semibold mt-0.5">
                            {item.specialty && <span>{item.specialty}</span>}
                            {item.specialty && item.location && <span aria-hidden="true">•</span>}
                            {item.location && (
                                <span className="inline-flex items-center gap-0.5 text-white/85 font-medium">
                                    <MapPin size={11} />
                                    {item.location}
                                </span>
                            )}
                        </div>
                    </div>
                </button>

                {/* Quote & Rating */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                        <div
                            className="flex items-center gap-0.5 text-[#D86A33]"
                            aria-label={`Calificación ${rating} de 5`}
                        >
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                                <Star
                                    key={starIdx}
                                    size={13}
                                    className={starIdx < rating ? 'fill-current' : 'text-[#FFC99C]'}
                                />
                            ))}
                        </div>
                        {item.quote && (
                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3">
                                &ldquo;{item.quote}&rdquo;
                            </p>
                        )}
                    </div>

                    {/* Linked Product Footer */}
                    {item.product && item.product.name && (
                        <Link
                            href={item.product.href || '/categorias/gorros'}
                            className="group/prod flex items-center gap-3 pt-3 border-t border-[#FFC99C]/50"
                        >
                            <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0">
                                <img
                                    src={item.product.imageSrc || item.photoSrc}
                                    alt={item.product.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover/prod:scale-110"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-black uppercase tracking-wider text-[#D86A33]">
                                    {item.product.categoryLabel || 'Catálogo'}
                                </span>
                                <span className="block text-xs font-black text-[#5F2142] group-hover/prod:text-[#D86A33] transition-colors truncate">
                                    {item.product.name}
                                </span>
                                <span className="block text-[11px] font-bold text-gray-500">
                                    {item.product.price || 'Ver catálogo'}
                                </span>
                            </div>
                            <span className="w-8 h-8 rounded-full bg-[#FFF4EB] text-[#D86A33] group-hover/prod:bg-[#D86A33] group-hover/prod:text-white flex items-center justify-center shrink-0 transition-colors">
                                <ArrowUpRight size={15} />
                            </span>
                        </Link>
                    )}
                </div>
            </article>
        );
    };

    return (
        <section id="nuestros-clientes" className="pt-4 pb-8 md:pt-5 md:pb-10 bg-white relative overflow-hidden scroll-mt-20">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-[#FFF9F5] border-2 border-dashed border-[#FFC99C] rounded-[2rem] p-5 sm:p-6 lg:p-8 shadow-xs">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#FFC99C]/60">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-[#D86A33]">
                                <span className="w-2 h-2 rounded-full bg-[#D86A33]" />
                                <span>COMUNIDAD BOHEME</span>
                            </div>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#5F2142] tracking-tight">
                                Nuestros Clientes <span className="text-[#D86A33]">✦</span>
                            </h2>
                            <p className="text-sm sm:text-base text-gray-600 max-w-2xl font-normal">
                                Profesionales de la salud que nos acompañan en cada guardia luciendo sus productos Boheme.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
                            {clients.length > 4 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAllGrid((prev) => !prev)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-[#FFF4EB] text-[#5F2142] border border-[#FFC99C] text-xs font-black transition-all cursor-pointer shadow-2xs"
                                >
                                    {showAllGrid ? (
                                        <>
                                            <SlidersHorizontal size={14} className="text-[#D86A33]" />
                                            <span>Vista carrusel</span>
                                        </>
                                    ) : (
                                        <>
                                            <LayoutGrid size={14} className="text-[#D86A33]" />
                                            <span>Ver todos ({clients.length})</span>
                                        </>
                                    )}
                                </button>
                            )}

                            <a
                                href={WHATSAPP_SHARE_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#5F2142] hover:bg-[#43142e] text-white text-xs sm:text-sm font-black transition-all hover:-translate-y-0.5 shadow-md shadow-[#5F2142]/15"
                            >
                                <Camera size={15} />
                                <span>Comparte tu foto</span>
                            </a>
                        </div>
                    </div>

                    {/* AUTO-ADAPTIVE LAYOUT BASED ON NUMBER OF CLIENTS */}
                    {clients.length === 0 ? (
                        /* 0 Clients: Clean invitation state */
                        <div className="py-12 text-center bg-white rounded-3xl border border-[#FFC99C]/70 px-6">
                            <div className="w-14 h-14 rounded-2xl bg-[#FFF4EB] text-[#D86A33] flex items-center justify-center mx-auto mb-4">
                                <Camera size={26} />
                            </div>
                            <h3 className="text-lg font-black text-[#5F2142] mb-1">
                                ¡Sé parte de nuestra comunidad!
                            </h3>
                            <p className="text-sm text-gray-500 max-w-md mx-auto mb-5">
                                Envíanos una foto usando tus gorros, lanyards o accesorios Boheme y aparece en nuestra galería.
                            </p>
                            <a
                                href={WHATSAPP_SHARE_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D86A33] hover:bg-[#c25925] text-white text-xs sm:text-sm font-black transition-colors shadow-md shadow-[#D86A33]/25"
                            >
                                <Camera size={15} />
                                <span>Enviar mi foto por WhatsApp</span>
                            </a>
                        </div>
                    ) : clients.length === 1 ? (
                        /* 1 Client: Centered Editorial Spotlight Card */
                        (() => {
                            const item = clients[0];
                            const rating = item.rating ?? 5;
                            return (
                                <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#FFC99C]/80 shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedIndex(0)}
                                        className="md:col-span-5 relative aspect-[4/4] md:aspect-auto bg-[#FFF4EB] overflow-hidden cursor-pointer group"
                                    >
                                        <img
                                            src={item.photoSrc}
                                            alt={item.photoAlt || item.clientName}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </button>
                                    <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-0.5 text-[#D86A33]">
                                                {Array.from({ length: 5 }).map((_, starIdx) => (
                                                    <Star
                                                        key={starIdx}
                                                        size={15}
                                                        className={starIdx < rating ? 'fill-current' : 'text-[#FFC99C]'}
                                                    />
                                                ))}
                                            </div>
                                            <div>
                                                <h3 className="text-xl sm:text-2xl font-black text-[#5F2142]">
                                                    {item.clientName}
                                                </h3>
                                                <p className="text-xs sm:text-sm font-bold text-[#D86A33] flex items-center gap-1.5 mt-0.5">
                                                    {item.specialty && <span>{item.specialty}</span>}
                                                    {item.specialty && item.location && <span>•</span>}
                                                    {item.location && (
                                                        <span className="inline-flex items-center gap-0.5 text-gray-500 font-medium">
                                                            <MapPin size={12} />
                                                            {item.location}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            {item.quote && (
                                                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                                                    &ldquo;{item.quote}&rdquo;
                                                </p>
                                            )}
                                        </div>

                                        {item.product && item.product.name && (
                                            <Link
                                                href={item.product.href || '/categorias/gorros'}
                                                className="group/prod flex items-center gap-3.5 pt-4 border-t border-[#FFC99C]/60"
                                            >
                                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0">
                                                    <img
                                                        src={item.product.imageSrc || item.photoSrc}
                                                        alt={item.product.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <span className="block text-[10px] font-black uppercase tracking-wider text-[#D86A33]">
                                                        {item.product.categoryLabel || 'Catálogo'}
                                                    </span>
                                                    <span className="block text-sm font-black text-[#5F2142] group-hover/prod:text-[#D86A33] transition-colors truncate">
                                                        {item.product.name}
                                                    </span>
                                                    <span className="block text-xs font-bold text-gray-500">
                                                        {item.product.price}
                                                    </span>
                                                </div>
                                                <span className="w-9 h-9 rounded-full bg-[#FFF4EB] text-[#D86A33] group-hover/prod:bg-[#D86A33] group-hover/prod:text-white flex items-center justify-center shrink-0 transition-colors">
                                                    <ArrowUpRight size={16} />
                                                </span>
                                            </Link>
                                        )}
                                    </div>
                                </article>
                            );
                        })()
                    ) : clients.length <= 4 ? (
                        /* 2, 3, or 4 Clients: Auto-centered responsive grid matching exact count */
                        <div
                            className={`grid grid-cols-1 gap-5 sm:gap-6 mx-auto ${
                                clients.length === 2
                                    ? 'sm:grid-cols-2 max-w-3xl'
                                    : clients.length === 3
                                        ? 'sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
                                        : 'sm:grid-cols-2 lg:grid-cols-4'
                            }`}
                        >
                            {clients.map((item, idx) => renderClientCard(item, idx))}
                        </div>
                    ) : isCarouselMode ? (
                        /* 5+ Clients (Default): Auto-fitting Horizontal Carousel with Prev/Next & Dots */
                        <div className="relative">
                            <div className="relative">
                                {canScrollLeft && (
                                    <button
                                        type="button"
                                        onClick={() => scrollCarousel('left')}
                                        aria-label="Ver clientes anteriores"
                                        className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white hover:bg-[#5F2142] text-[#5F2142] hover:text-white border-2 border-[#FFC99C] hover:border-[#5F2142] shadow-lg items-center justify-center transition-all cursor-pointer"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                )}

                                {canScrollRight && (
                                    <button
                                        type="button"
                                        onClick={() => scrollCarousel('right')}
                                        aria-label="Ver más clientes"
                                        className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white hover:bg-[#5F2142] text-[#5F2142] hover:text-white border-2 border-[#FFC99C] hover:border-[#5F2142] shadow-lg items-center justify-center transition-all cursor-pointer"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                )}

                                <div
                                    ref={carouselRef}
                                    onScroll={updateCarouselControls}
                                    className="flex gap-5 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth scrollbar-none"
                                >
                                    {clients.map((item, idx) =>
                                        renderClientCard(
                                            item,
                                            idx,
                                            'snap-start shrink-0 w-[84%] sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]'
                                        )
                                    )}
                                </div>
                            </div>

                            {/* Carousel Dots & Mobile Controls */}
                            <div className="mt-4 flex items-center justify-between sm:justify-center gap-4">
                                <div className="flex sm:hidden items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => scrollCarousel('left')}
                                        disabled={!canScrollLeft}
                                        aria-label="Anterior"
                                        className="w-9 h-9 rounded-full bg-white border border-[#FFC99C] text-[#5F2142] disabled:opacity-40 flex items-center justify-center"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scrollCarousel('right')}
                                        disabled={!canScrollRight}
                                        aria-label="Siguiente"
                                        className="w-9 h-9 rounded-full bg-white border border-[#FFC99C] text-[#5F2142] disabled:opacity-40 flex items-center justify-center"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                                    {clients.map((item, idx) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => scrollToCard(idx)}
                                            aria-label={`Ir al cliente ${idx + 1}`}
                                            className={`h-2 rounded-full transition-all cursor-pointer ${
                                                activeSlide === idx
                                                    ? 'w-6 bg-[#D86A33]'
                                                    : 'w-2 bg-[#FFC99C] hover:bg-[#D86A33]/60'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* 5+ Clients (Expanded Grid): Self-centering flex-wrap gallery (no orphan left-aligned gaps) */
                        <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
                            {clients.map((item, idx) =>
                                renderClientCard(
                                    item,
                                    idx,
                                    'w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]'
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Detail Preview Modal with Prev/Next navigation */}
            {selectedClient && selectedIndex !== null && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Experiencia de ${selectedClient.clientName}`}
                    onClick={() => setSelectedIndex(null)}
                    className="fixed inset-0 z-50 bg-[#43142e]/65 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border-2 border-[#FFC99C] grid grid-cols-1 sm:grid-cols-2"
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedIndex(null)}
                            aria-label="Cerrar vista previa"
                            className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#5F2142] text-[#5F2142] hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        <div className="relative aspect-square sm:aspect-auto bg-[#FFF4EB] overflow-hidden">
                            <img
                                src={selectedClient.photoSrc}
                                alt={selectedClient.photoAlt || selectedClient.clientName}
                                className="w-full h-full object-cover"
                            />
                            {clients.length > 1 && (
                                <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedIndex(
                                                (selectedIndex - 1 + clients.length) % clients.length
                                            )
                                        }
                                        aria-label="Cliente anterior"
                                        className="w-8 h-8 rounded-full bg-white/90 hover:bg-[#5F2142] text-[#5F2142] hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedIndex((selectedIndex + 1) % clients.length)
                                        }
                                        aria-label="Siguiente cliente"
                                        className="w-8 h-8 rounded-full bg-white/90 hover:bg-[#5F2142] text-[#5F2142] hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                    <span className="px-2.5 py-1 rounded-full bg-[#43142e]/80 text-white text-[10px] font-bold">
                                        {selectedIndex + 1} / {clients.length}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="p-6 flex flex-col justify-between gap-6">
                            <div className="space-y-3">
                                <div className="flex items-center gap-0.5 text-[#D86A33]">
                                    {Array.from({ length: 5 }).map((_, starIdx) => (
                                        <Star
                                            key={starIdx}
                                            size={15}
                                            className={
                                                starIdx < (selectedClient.rating ?? 5)
                                                    ? 'fill-current'
                                                    : 'text-[#FFC99C]'
                                            }
                                        />
                                    ))}
                                </div>

                                <div>
                                    <h3 className="text-xl font-black text-[#5F2142]">
                                        {selectedClient.clientName}
                                    </h3>
                                    <p className="text-xs font-bold text-[#D86A33] flex items-center flex-wrap gap-1.5 mt-0.5">
                                        {selectedClient.specialty && <span>{selectedClient.specialty}</span>}
                                        {selectedClient.specialty && selectedClient.location && <span>•</span>}
                                        {selectedClient.location && (
                                            <span className="inline-flex items-center gap-0.5 text-gray-500 font-medium">
                                                <MapPin size={12} />
                                                {selectedClient.location}
                                            </span>
                                        )}
                                    </p>
                                </div>

                                {selectedClient.quote && (
                                    <div className="relative pt-1">
                                        <Quote size={18} className="text-[#FFC99C] mb-1" />
                                        <p className="text-sm text-gray-600 leading-relaxed">
                                            {selectedClient.quote}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {selectedClient.product && selectedClient.product.name && (
                                <div className="space-y-2.5 pt-4 border-t border-[#FFC99C]/60">
                                    <span className="block text-[10px] font-black uppercase tracking-wider text-gray-400">
                                        Producto destacado
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0">
                                            <img
                                                src={selectedClient.product.imageSrc || selectedClient.photoSrc}
                                                alt={selectedClient.product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-black text-[#5F2142] truncate">
                                                {selectedClient.product.name}
                                            </div>
                                            <div className="text-xs font-bold text-[#D86A33]">
                                                {selectedClient.product.price || 'Ver catálogo'}
                                            </div>
                                        </div>
                                    </div>
                                    <Link
                                        href={selectedClient.product.href || '/categorias/gorros'}
                                        onClick={() => setSelectedIndex(null)}
                                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#D86A33] hover:bg-[#c25925] text-white text-xs sm:text-sm font-black transition-colors shadow-md shadow-[#D86A33]/25"
                                    >
                                        <span>Ver producto</span>
                                        <ArrowUpRight size={16} />
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
