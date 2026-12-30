'use client';

import { useState, useEffect } from 'react';
import {
    X,
    ShoppingCart,
    Plus,
    Minus,
    ZoomIn,
    ZoomOut,
    ChevronLeft,
    ChevronRight,
    PackageCheck,
    Clock,
} from 'lucide-react';
import { Product, CATEGORIES, normalizeCategorySlug } from '@/lib/db';
import { parseImages } from '@/lib/utils';
import { useCartStore } from '@/lib/store';

interface ProductDetailModalProps {
    product: Product;
    isOpen: boolean;
    onClose: () => void;
    initialQuantity?: number;
    isEncargoEligible?: boolean;
    isSingleUnitStock?: boolean;
    assignedCategoryName?: string;
}

export default function ProductDetailModal({
    product,
    isOpen,
    onClose,
    initialQuantity = 1,
    isEncargoEligible = false,
    isSingleUnitStock = false,
    assignedCategoryName = '',
}: ProductDetailModalProps) {
    const { addItem, toggleCart } = useCartStore();
    const gallery = parseImages(product.image_url);
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const [quantity, setQuantity] = useState(isSingleUnitStock ? 1 : Math.max(1, initialQuantity));
    const [quantityInput, setQuantityInput] = useState(String(isSingleUnitStock ? 1 : Math.max(1, initialQuantity)));

    useEffect(() => {
        if (isOpen) {
            setActiveImgIdx(0);
            setIsZoomed(false);
            const q = isSingleUnitStock ? 1 : Math.max(1, initialQuantity);
            setQuantity(q);
            setQuantityInput(String(q));
        }
    }, [isOpen, initialQuantity, isSingleUnitStock, product.id]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'ArrowRight' && gallery.length > 1) {
                setActiveImgIdx((prev) => (prev + 1) % gallery.length);
            } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
                setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, gallery.length]);

    if (!isOpen) return null;

    const normalizedSlug = normalizeCategorySlug(product.categoria_slug);
    const sectionTitle = CATEGORIES[normalizedSlug]?.title || 'Catálogo';
    const availableStock = product.stock !== undefined ? Math.max(0, Number(product.stock)) : 20;
    const isPorEncargo = isEncargoEligible && (availableStock <= 0 || quantity > availableStock);

    const handleDecrement = () => {
        const next = Math.max(1, quantity - 1);
        setQuantity(next);
        setQuantityInput(String(next));
    };

    const handleIncrement = () => {
        const next = quantity + 1;
        setQuantity(next);
        setQuantityInput(String(next));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
        setQuantityInput(digitsOnly);
        if (digitsOnly !== '') {
            const parsed = parseInt(digitsOnly, 10);
            if (!isNaN(parsed) && parsed >= 1) {
                setQuantity(parsed);
            }
        }
    };

    const handleInputBlur = () => {
        const parsed = parseInt(quantityInput, 10);
        if (!quantityInput || isNaN(parsed) || parsed < 1) {
            setQuantity(1);
            setQuantityInput('1');
        } else {
            setQuantity(parsed);
            setQuantityInput(String(parsed));
        }
    };

    const handleAddToCart = () => {
        const rawQty = Math.max(1, parseInt(quantityInput, 10) || quantity || 1);
        const finalQty = isSingleUnitStock ? 1 : rawQty;
        const requiresEncargo = isEncargoEligible && (availableStock <= 0 || finalQty > availableStock);

        addItem({
            cart_item_id: `${product.id}-${Date.now()}`,
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: finalQty,
            image_url: product.image_url,
            categoria_slug: product.categoria_slug,
            subcategoria_id: product.subcategoria_id,
            type_color: product.type_color,
            genero: product.genero,
            modelo: product.modelo,
            cinta: product.cinta,
            is_personalizado: false,
            es_por_encargo: requiresEncargo,
            stock_disponible: isEncargoEligible ? availableStock : undefined,
        });
        onClose();
        toggleCart();
    };

    const activeImg = gallery[activeImgIdx] || gallery[0] || '/cat_accesorios.png';
    const subtotal = product.price * (isSingleUnitStock ? 1 : quantity);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#43142e]/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative bg-white rounded-3xl sm:rounded-[2rem] max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl border-2 border-[#FFC99C] grid grid-cols-1 lg:grid-cols-12"
            >
                {/* Close button */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar ventana"
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 w-9 h-9 rounded-full bg-white/95 hover:bg-[#5F2142] text-[#5F2142] hover:text-white border border-gray-200 flex items-center justify-center shadow-md transition-colors cursor-pointer"
                >
                    <X size={18} />
                </button>

                {/* LEFT COLUMN: FULL GALLERY + ZOOM + THUMBNAILS */}
                <div className="lg:col-span-6 bg-[#FFF9F5] p-4 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#FFC99C]/50">
                    {/* Top zoom bar */}
                    <div className="flex items-center justify-between mb-2.5">
                        <button
                            type="button"
                            onClick={() => setIsZoomed((z) => !z)}
                            title={isZoomed ? 'Alejar imagen' : 'Acercar imagen'}
                            className="w-8 h-8 rounded-full bg-white border border-[#FFC99C]/80 text-[#5F2142] hover:text-[#D86A33] flex items-center justify-center shadow-2xs cursor-pointer"
                        >
                            {isZoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                        </button>
                        {gallery.length > 1 && (
                            <span className="px-2.5 py-1 rounded-full bg-white border border-[#FFC99C]/70 text-[11px] font-black text-[#5F2142]">
                                Foto {activeImgIdx + 1} de {gallery.length}
                            </span>
                        )}
                    </div>

                    {/* Main image */}
                    <div
                        onClick={() => setIsZoomed((z) => !z)}
                        className={`relative ${
                            isZoomed ? 'h-64 sm:h-80' : 'h-56 sm:h-72'
                        } lg:h-auto lg:aspect-square rounded-2xl lg:rounded-3xl bg-white border border-[#FFC99C]/50 shadow-inner overflow-hidden flex items-center justify-center cursor-zoom-in group transition-all`}
                    >
                        <img
                            src={activeImg}
                            alt={`${product.name} - Foto ${activeImgIdx + 1}`}
                            className={`w-full h-full object-contain transition-transform duration-500 ${
                                isZoomed ? 'scale-135 cursor-zoom-out' : 'group-hover:scale-105'
                            }`}
                        />

                        {gallery.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
                                    }}
                                    aria-label="Foto anterior"
                                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-[#5F2142] text-[#5F2142] hover:text-white border border-[#FFC99C] shadow-md flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveImgIdx((prev) => (prev + 1) % gallery.length);
                                    }}
                                    aria-label="Siguiente foto"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-[#5F2142] text-[#5F2142] hover:text-white border border-[#FFC99C] shadow-md flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </>
                        )}
                    </div>

                    {/* All Thumbnails Strip */}
                    {gallery.length > 1 && (
                        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                            {gallery.map((imgUrl, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveImgIdx(idx)}
                                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl overflow-hidden border-2 shrink-0 bg-white transition-all cursor-pointer ${
                                        activeImgIdx === idx
                                            ? 'border-[#5F2142] ring-2 ring-[#5F2142]/20 scale-105'
                                            : 'border-gray-200 opacity-70 hover:opacity-100 hover:border-[#D86A33]'
                                    }`}
                                >
                                    <img
                                        src={imgUrl}
                                        alt={`${product.name} miniatura ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* RIGHT COLUMN: PRODUCT DETAILS + QUANTITY + ADD TO CART */}
                <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-5 overflow-y-auto max-h-[55vh] lg:max-h-[92vh]">
                    <div className="space-y-4 pr-6">
                        <div className="space-y-1.5">
                            <div className="text-[11px] font-black uppercase tracking-widest text-gray-400">
                                BOHEME • {sectionTitle}
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#5F2142] tracking-tight leading-tight">
                                {product.name}
                            </h2>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                <span className="text-2xl sm:text-3xl font-black text-[#5F2142]">
                                    ${product.price.toFixed(2)}
                                </span>
                                {assignedCategoryName && (
                                    <span className="px-3 py-1 rounded-full text-[11px] font-black bg-[#FFF4EB] border border-[#D86A33]/40 text-[#D86A33]">
                                        ✦ {assignedCategoryName}
                                    </span>
                                )}
                            </div>
                        </div>

                        {product.description && (
                            <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#FFC99C]/60">
                                <span className="block text-[10px] font-black uppercase tracking-wider text-[#D86A33] mb-1">
                                    Descripción del producto
                                </span>
                                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                    {product.description}
                                </p>
                            </div>
                        )}

                        {isEncargoEligible && (
                            <div className="space-y-2">
                                {availableStock > 0 ? (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-emerald-50 border border-emerald-200 text-emerald-700">
                                        <PackageCheck size={14} />
                                        <span>
                                            Stock disponible: {availableStock}{' '}
                                            {availableStock === 1 ? 'unidad' : 'unidades'}
                                        </span>
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-amber-50 border border-amber-300 text-amber-800">
                                        <Clock size={14} />
                                        <span>Stock: 0 uds. • Disponible por encargo</span>
                                    </span>
                                )}

                                {isPorEncargo && availableStock > 0 && (
                                    <div className="px-3 py-2 rounded-xl bg-[#FFF4EB] border border-[#D86A33]/40 text-xs font-bold text-[#5F2142] flex items-center gap-2">
                                        <Clock size={14} className="text-[#D86A33] shrink-0" />
                                        <span>
                                            Solicitas {quantity} uds (hay {availableStock} en stock). Se gestionará por encargo.
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer Action Controls */}
                    <div className="pt-4 border-t border-[#FFC99C]/60 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            {!isSingleUnitStock ? (
                                <div className="flex items-center gap-2.5">
                                    <span className="text-xs font-black uppercase tracking-wider text-gray-500">
                                        Cantidad:
                                    </span>
                                    <div className="flex items-center border border-[#FFC99C] rounded-full bg-[#FFF9F5] p-1">
                                        <button
                                            type="button"
                                            onClick={handleDecrement}
                                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F2142] hover:bg-[#FFC99C]/50 hover:text-[#D86A33] transition-colors cursor-pointer"
                                            aria-label="Disminuir cantidad"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            value={quantityInput}
                                            onChange={handleInputChange}
                                            onBlur={handleInputBlur}
                                            aria-label="Cantidad"
                                            className="w-10 text-center font-black text-sm text-[#5F2142] bg-transparent outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleIncrement}
                                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5F2142] hover:bg-[#FFC99C]/50 hover:text-[#D86A33] transition-colors cursor-pointer"
                                            aria-label="Aumentar cantidad"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <span className="text-xs font-black text-gray-500">Pieza única en stock (1 ud.)</span>
                            )}

                            <div className="text-right">
                                <span className="block text-[10px] font-bold uppercase text-gray-400">
                                    Total
                                </span>
                                <span className="text-lg font-black text-[#D86A33]">
                                    ${subtotal.toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className={`w-full py-3.5 px-6 rounded-full text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer ${
                                isPorEncargo
                                    ? 'bg-[#5F2142] hover:bg-[#43142e] shadow-[#5F2142]/25'
                                    : 'bg-[#D86A33] hover:bg-[#5F2142] shadow-[#D86A33]/25'
                            }`}
                        >
                            {isPorEncargo ? (
                                <>
                                    <Clock size={17} className="text-[#FFC99C]" />
                                    <span>Solicitar por Encargo (${subtotal.toFixed(2)})</span>
                                </>
                            ) : (
                                <>
                                    <ShoppingCart size={17} />
                                    <span>Añadir al Carrito (${subtotal.toFixed(2)})</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
