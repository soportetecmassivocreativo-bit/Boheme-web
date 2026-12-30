'use client';

import Link from 'next/link';
import { ShoppingCart, Menu, X, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '@/lib/store';
import type { CategoryInfo } from '@/lib/db';
import { useSections } from '@/lib/useSections';
import { BOHEME_INSTAGRAM_URL, BOHEME_INSTAGRAM_HANDLE } from './InstagramInviteBanner';

interface NavbarProps {
    initialSections?: CategoryInfo[];
}

export default function Navbar({ initialSections }: NavbarProps = {}) {
    const [isOpen, setIsOpen] = useState(false);
    const { items, toggleCart } = useCartStore();
    const sections = useSections(initialSections);

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16 sm:h-20 gap-3">
                    {/* Logo styled in #5F2142 -> Lleva al inicio del sitio web */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" onClick={() => setIsOpen(false)} className="flex items-center group" title="Ir al inicio">
                            <img 
                                src="/logo-wine.png" 
                                alt="BOHEME" 
                                className="w-[108px] sm:w-[140px] lg:w-[150px] h-auto object-contain transition-transform group-hover:scale-105 drop-shadow-sm" 
                            />
                        </Link>
                    </div>

                    {/* Desktop & Tablet Navigation Links (Secciones de Productos dinámicas) */}
                    <div className="hidden md:flex items-center gap-4 lg:gap-6 overflow-x-auto scrollbar-none py-1">
                        {sections.map((sec) => (
                            <Link
                                key={sec.id}
                                href={`/categorias/${sec.id}`}
                                prefetch={true}
                                className="text-[#5F2142] hover:text-[#D86A33] transition-colors font-bold text-xs lg:text-[15px] whitespace-nowrap shrink-0"
                            >
                                {sec.navLabel || sec.title}
                            </Link>
                        ))}
                    </div>

                    {/* Actions: Instagram, Admin Access, Cart & Mobile Menu */}
                    <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
                        <a
                            href={BOHEME_INSTAGRAM_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FFF9F5] hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] text-[#5F2142] hover:text-white border border-[#FFC99C]/80 hover:border-transparent transition-all duration-200 shadow-2xs"
                            aria-label={`Visitar Instagram ${BOHEME_INSTAGRAM_HANDLE}`}
                            title={`Síguenos en Instagram ${BOHEME_INSTAGRAM_HANDLE}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                            </svg>
                        </a>
                        <Link
                            href="/admin/login"
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#FFF9F5] hover:bg-[#5F2142] text-[#5F2142] hover:text-white border border-[#FFC99C]/80 hover:border-[#5F2142] transition-all duration-200 text-[11px] sm:text-xs font-extrabold shadow-2xs whitespace-nowrap"
                            title="Acceso para administradores"
                        >
                            <ShieldCheck size={15} className="text-[#D86A33] flex-shrink-0" />
                            <span className="hidden sm:inline">Acceso para administradores</span>
                            <span className="inline sm:hidden">Acceso Admin</span>
                        </Link>
                        <button 
                            onClick={toggleCart} 
                            className="text-[#5F2142] hover:text-[#D86A33] transition-colors relative p-2.5 rounded-full hover:bg-[#FFF9F5] border border-transparent hover:border-[#FFC99C]/60"
                            aria-label="Ver Carrito de Compras"
                            title="Tu Carrito de Compras"
                        >
                            <ShoppingCart size={25} strokeWidth={2.3} />
                            <span className="absolute -top-1 -right-1 bg-[#D86A33] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold shadow-md">
                                {items.reduce((acc, item) => acc + item.quantity, 0)}
                            </span>
                        </button>
                        <button 
                            className="md:hidden text-[#5F2142] hover:text-[#D86A33] p-2 rounded-xl hover:bg-[#FFF9F5]" 
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label="Abrir Menú"
                        >
                            {isOpen ? <X size={26} /> : <Menu size={26} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu (Secciones de Productos + Acceso Admin) */}
            {isOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 py-4 px-5 space-y-2 shadow-xl animate-fadeIn max-h-[75vh] overflow-y-auto">
                    {sections.map((sec) => (
                        <Link
                            key={sec.id}
                            href={`/categorias/${sec.id}`}
                            onClick={() => setIsOpen(false)}
                            className="block text-[#5F2142] hover:text-[#D86A33] hover:bg-[#FFF9F5] font-bold py-2.5 px-3 rounded-xl transition-colors"
                        >
                            {sec.navLabel || sec.title}
                        </Link>
                    ))}
                    <div className="pt-2 mt-2 border-t border-gray-100 space-y-2">
                        <a
                            href={BOHEME_INSTAGRAM_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#5F2142] via-[#8134AF] to-[#D86A33] text-white font-extrabold text-sm transition-opacity hover:opacity-95 shadow-sm"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                            </svg>
                            <span>Visitar Instagram {BOHEME_INSTAGRAM_HANDLE}</span>
                        </a>
                        <Link
                            href="/admin/login"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#FFF9F5] hover:bg-[#5F2142] text-[#5F2142] hover:text-white border border-[#FFC99C] font-extrabold text-sm transition-colors"
                        >
                            <ShieldCheck size={17} className="text-[#D86A33]" />
                            Acceso para administradores
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
