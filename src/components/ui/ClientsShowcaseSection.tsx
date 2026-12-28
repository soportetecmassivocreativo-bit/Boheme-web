'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    Camera,
    MapPin,
    Quote,
    Star,
    X,
} from 'lucide-react';

export interface ClientShowcaseItem {
    id: string;
    clientName: string;
    specialty: string;
    location: string;
    /** Reemplazar con la foto real del cliente (ej. '/clientes/cliente-1.jpg') */
    photoSrc: string;
    photoAlt: string;
    quote: string;
    product: {
        name: string;
        categoryLabel: string;
        price: string;
        href: string;
        /** Reemplazar con la foto real del producto asociado */
        imageSrc: string;
    };
}

// ============================================================================
// DATOS MODELO — NUESTROS CLIENTES (Fácil de reemplazar con fotos y productos reales)
// ============================================================================
const CLIENT_SHOWCASE_ITEMS: ClientShowcaseItem[] = [
    {
        id: 'cliente-1',
        clientName: 'Dra. Camila R.',
        specialty: 'Pediatría',
        location: 'Coro, Falcón',
        photoSrc: '/cat_gorros.png',
        photoAlt: 'Cliente Boheme luciendo Gorro Quirúrgico Estampado',
        quote:
            'La tela es súper fresca para guardias largas y el ajuste queda perfecto. Los estampados siempre sacan una sonrisa a mis pacientes.',
        product: {
            name: 'Gorro Quirúrgico Estampado',
            categoryLabel: 'Gorros',
            price: 'Desde $8.00',
            href: '/categorias/gorros',
            imageSrc: '/cat_gorros.png',
        },
    },
    {
        id: 'cliente-2',
        clientName: 'Dr. Alejandro M.',
        specialty: 'Cirugía General',
        location: 'Caracas',
        photoSrc: '/cat_equipos.png',
        photoAlt: 'Cliente Boheme con equipos médicos de diagnóstico',
        quote:
            'Excelente atención y calidad en cada detalle. Pedí mis accesorios y equipo para el hospital y todo llegó impecable.',
        product: {
            name: 'Equipos de Diagnóstico',
            categoryLabel: 'Equipos Médicos',
            price: 'Ver catálogo',
            href: '/categorias/equipos-medicos',
            imageSrc: '/cat_equipos.png',
        },
    },
    {
        id: 'cliente-3',
        clientName: 'Od. Valentina P.',
        specialty: 'Odontología',
        location: 'Valencia',
        photoSrc: '/cat_accesorios.png',
        photoAlt: 'Cliente Boheme con Lanyard Personalizado y accesorios',
        quote:
            'Me encantó mi lanyard personalizado con mi nombre y especialidad. Los colores del estampado se ven increíbles.',
        product: {
            name: 'Lanyard Personalizado',
            categoryLabel: 'Lanyards',
            price: 'Desde $3.00',
            href: '/categorias/lanyards',
            imageSrc: '/cat_accesorios.png',
        },
    },
    {
        id: 'cliente-4',
        clientName: 'Lic. Sofía G.',
        specialty: 'Enfermería',
        location: 'Maracaibo',
        photoSrc: '/hero_bg.png',
        photoAlt: 'Cliente Boheme con accesorios esenciales de guardia',
        quote:
            'Todo lo que necesito para mis turnos en un solo lugar. Calidad de primera, súper cómodos y con envío rápido.',
        product: {
            name: 'Accesorios de Guardia',
            categoryLabel: 'Accesorios',
            price: 'Desde $2.00',
            href: '/categorias/accesorios-medicos',
            imageSrc: '/cat_accesorios.png',
        },
    },
];

const WHATSAPP_SHARE_URL =
    'https://wa.me/584121409976?text=' +
    encodeURIComponent(
        '¡Hola BOHEME! Quiero compartir mi foto usando mis productos Boheme para la sección de Nuestros Clientes.'
    );

export default function ClientsShowcaseSection() {
    const [selectedClient, setSelectedClient] = useState<ClientShowcaseItem | null>(null);

    useEffect(() => {
        if (!selectedClient) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setSelectedClient(null);
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [selectedClient]);

    return (
        <section id="nuestros-clientes" className="py-12 md:py-16 bg-white relative overflow-hidden">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-[#FFF9F5] border-2 border-dashed border-[#FFC99C] rounded-[2rem] p-6 sm:p-8 lg:p-10 shadow-xs">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#FFC99C]/60">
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

                        <a
                            href={WHATSAPP_SHARE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#5F2142] hover:bg-[#43142e] text-white text-xs sm:text-sm font-black transition-all hover:-translate-y-0.5 shadow-md shadow-[#5F2142]/15 self-start md:self-auto shrink-0"
                        >
                            <Camera size={15} />
                            <span>Comparte tu foto</span>
                        </a>
                    </div>

                    {/* 4-Column Client Lookbook Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                        {CLIENT_SHOWCASE_ITEMS.map((item) => (
                            <article
                                key={item.id}
                                className="group bg-white rounded-3xl border border-[#FFC99C]/70 hover:border-[#D86A33] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden"
                            >
                                {/* Client Photo Slot */}
                                <button
                                    type="button"
                                    onClick={() => setSelectedClient(item)}
                                    aria-label={`Ver detalles de ${item.clientName}`}
                                    className="relative aspect-[4/5] w-full overflow-hidden bg-[#FFF4EB] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D86A33]"
                                >
                                    <img
                                        src={item.photoSrc}
                                        alt={item.photoAlt}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />

                                    {/* Subtle bottom scrim for client identity readability */}
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#43142e]/85 via-[#43142e]/35 to-transparent pt-12 pb-3.5 px-4">
                                        <div className="text-white font-black text-base leading-tight">
                                            {item.clientName}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[#FFC99C] text-xs font-semibold mt-0.5">
                                            <span>{item.specialty}</span>
                                            <span aria-hidden="true">•</span>
                                            <span className="inline-flex items-center gap-0.5 text-white/85 font-medium">
                                                <MapPin size={11} />
                                                {item.location}
                                            </span>
                                        </div>
                                    </div>
                                </button>

                                {/* Quote & Rating */}
                                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-0.5 text-[#D86A33]" aria-label="Calificación 5 de 5">
                                            {Array.from({ length: 5 }).map((_, idx) => (
                                                <Star key={idx} size={13} className="fill-current" />
                                            ))}
                                        </div>
                                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3">
                                            &ldquo;{item.quote}&rdquo;
                                        </p>
                                    </div>

                                    {/* Linked Product Footer */}
                                    <Link
                                        href={item.product.href}
                                        className="group/prod flex items-center gap-3 pt-3 border-t border-[#FFC99C]/50"
                                    >
                                        <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0">
                                            <img
                                                src={item.product.imageSrc}
                                                alt={item.product.name}
                                                loading="lazy"
                                                decoding="async"
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover/prod:scale-110"
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <span className="block text-[9px] font-black uppercase tracking-wider text-[#D86A33]">
                                                {item.product.categoryLabel}
                                            </span>
                                            <span className="block text-xs font-black text-[#5F2142] group-hover/prod:text-[#D86A33] transition-colors truncate">
                                                {item.product.name}
                                            </span>
                                            <span className="block text-[11px] font-bold text-gray-500">
                                                {item.product.price}
                                            </span>
                                        </div>
                                        <span className="w-8 h-8 rounded-full bg-[#FFF4EB] text-[#D86A33] group-hover/prod:bg-[#D86A33] group-hover/prod:text-white flex items-center justify-center shrink-0 transition-colors">
                                            <ArrowUpRight size={15} />
                                        </span>
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>

            {/* Detail Preview Modal */}
            {selectedClient && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Experiencia de ${selectedClient.clientName}`}
                    onClick={() => setSelectedClient(null)}
                    className="fixed inset-0 z-50 bg-[#43142e]/65 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border-2 border-[#FFC99C] grid grid-cols-1 sm:grid-cols-2"
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedClient(null)}
                            aria-label="Cerrar vista previa"
                            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-[#5F2142] text-[#5F2142] hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                        >
                            <X size={18} />
                        </button>

                        <div className="aspect-square sm:aspect-auto bg-[#FFF4EB] overflow-hidden">
                            <img
                                src={selectedClient.photoSrc}
                                alt={selectedClient.photoAlt}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <div className="p-6 flex flex-col justify-between gap-6">
                            <div className="space-y-3">
                                <div className="flex items-center gap-0.5 text-[#D86A33]">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                        <Star key={idx} size={15} className="fill-current" />
                                    ))}
                                </div>

                                <div>
                                    <h3 className="text-xl font-black text-[#5F2142]">
                                        {selectedClient.clientName}
                                    </h3>
                                    <p className="text-xs font-bold text-[#D86A33] flex items-center gap-1.5 mt-0.5">
                                        <span>{selectedClient.specialty}</span>
                                        <span>•</span>
                                        <span className="inline-flex items-center gap-0.5 text-gray-500 font-medium">
                                            <MapPin size={12} />
                                            {selectedClient.location}
                                        </span>
                                    </p>
                                </div>

                                <div className="relative pt-1">
                                    <Quote size={18} className="text-[#FFC99C] mb-1" />
                                    <p className="text-sm text-gray-600 leading-relaxed">
                                        {selectedClient.quote}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2.5 pt-4 border-t border-[#FFC99C]/60">
                                <span className="block text-[10px] font-black uppercase tracking-wider text-gray-400">
                                    Producto destacado
                                </span>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0">
                                        <img
                                            src={selectedClient.product.imageSrc}
                                            alt={selectedClient.product.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-sm font-black text-[#5F2142] truncate">
                                            {selectedClient.product.name}
                                        </div>
                                        <div className="text-xs font-bold text-[#D86A33]">
                                            {selectedClient.product.price}
                                        </div>
                                    </div>
                                </div>
                                <Link
                                    href={selectedClient.product.href}
                                    onClick={() => setSelectedClient(null)}
                                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#D86A33] hover:bg-[#c25925] text-white text-xs sm:text-sm font-black transition-colors shadow-md shadow-[#D86A33]/25"
                                >
                                    <span>Ver producto</span>
                                    <ArrowUpRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
