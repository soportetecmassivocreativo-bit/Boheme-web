'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
    Camera,
    Plus,
    Edit2,
    Trash2,
    X,
    Check,
    Star,
    MapPin,
    UploadCloud,
    Search,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    RefreshCw,
    ArrowUpRight,
    Sparkles,
    AlertCircle,
    Package,
} from 'lucide-react';
import type { ClientShowcaseItem } from '@/lib/clients';
import type { Product } from '@/lib/db';
import { parseImages } from '@/lib/utils';

interface AdminClientsTabProps {
    isDark: boolean;
    products: Product[];
}

const CATEGORY_LABELS: Record<string, { label: string; href: string }> = {
    gorros: { label: 'Gorros', href: '/categorias/gorros' },
    lanyards: { label: 'Lanyards', href: '/categorias/lanyards' },
    'accesorios-medicos': { label: 'Accesorios', href: '/categorias/accesorios-medicos' },
    'equipos-medicos': { label: 'Equipos Médicos', href: '/categorias/equipos-medicos' },
    'productos-personalizados': { label: 'Personalizados', href: '/categorias/productos-personalizados' },
};

/** Compress uploaded image client-side so smartphone photos stay fast and lightweight in Turso */
async function compressImageToDataUrl(file: File, maxDimension = 1000, quality = 0.82): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Formato de imagen inválido.'));
            img.onload = () => {
                let { width, height } = img;
                if (width > maxDimension || height > maxDimension) {
                    if (width > height) {
                        height = Math.round((height * maxDimension) / width);
                        width = maxDimension;
                    } else {
                        width = Math.round((width * maxDimension) / height);
                        height = maxDimension;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(String(reader.result));
                    return;
                }
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                try {
                    const compressed = canvas.toDataURL('image/jpeg', quality);
                    resolve(compressed);
                } catch {
                    resolve(String(reader.result));
                }
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    });
}

function getAdaptiveLayoutSummary(count: number): string {
    if (count === 0) return 'Sin clientes (muestra invitación a compartir foto)';
    if (count === 1) return '1 cliente • Tarjeta destacada centrada automáticamente';
    if (count <= 4) return `${count} clientes • Grilla auto-centrada de ${count} columnas`;
    return `${count} clientes • Carrusel interactivo automático + vista grilla centrada`;
}

export default function AdminClientsTab({ isDark, products }: AdminClientsTabProps) {
    const [clients, setClients] = useState<ClientShowcaseItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ClientShowcaseItem | null>(null);
    const [clientName, setClientName] = useState('');
    const [specialty, setSpecialty] = useState('');
    const [location, setLocation] = useState('');
    const [quote, setQuote] = useState('');
    const [rating, setRating] = useState(5);
    const [photoSrc, setPhotoSrc] = useState('');
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
    const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

    // Product association state
    const [productSearch, setProductSearch] = useState('');
    const [selectedProductId, setSelectedProductId] = useState<string>('');
    const [productName, setProductName] = useState('Gorro Quirúrgico Estampado');
    const [productCategoryLabel, setProductCategoryLabel] = useState('Gorros');
    const [productPrice, setProductPrice] = useState('Desde $8.00');
    const [productHref, setProductHref] = useState('/categorias/gorros');
    const [productImageSrc, setProductImageSrc] = useState('/cat_gorros.png');

    const fileInputRef = useRef<HTMLInputElement>(null);

    const showToast = (type: 'success' | 'error', text: string) => {
        setFeedback({ type, text });
        window.setTimeout(() => {
            setFeedback((prev) => (prev?.text === text ? null : prev));
        }, 4000);
    };

    const loadClients = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/clients', { cache: 'no-store' });
            if (!res.ok) throw new Error('No se pudieron cargar los clientes');
            const data = await res.json();
            if (Array.isArray(data.clients)) {
                setClients(data.clients);
            }
        } catch (err) {
            console.error(err);
            showToast('error', 'Error al cargar la galería de clientes.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadClients();
    }, []);

    const filteredProducts = useMemo(() => {
        const q = productSearch.trim().toLowerCase();
        if (!q) return products.slice(0, 12);
        return products
            .filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    (p.categoria_slug || '').toLowerCase().includes(q)
            )
            .slice(0, 12);
    }, [products, productSearch]);

    const openAddModal = () => {
        setEditingItem(null);
        setClientName('');
        setSpecialty('');
        setLocation('Venezuela');
        setQuote('');
        setRating(5);
        setPhotoSrc('');
        setProductSearch('');
        setSelectedProductId('');
        setProductName('Gorro Quirúrgico Estampado');
        setProductCategoryLabel('Gorros');
        setProductPrice('Desde $8.00');
        setProductHref('/categorias/gorros');
        setProductImageSrc('/cat_gorros.png');
        setIsModalOpen(true);
    };

    const openEditModal = (item: ClientShowcaseItem) => {
        setEditingItem(item);
        setClientName(item.clientName);
        setSpecialty(item.specialty || '');
        setLocation(item.location || '');
        setQuote(item.quote || '');
        setRating(item.rating ?? 5);
        setPhotoSrc(item.photoSrc || '');
        setProductSearch('');
        setSelectedProductId(item.product?.productId || '');
        setProductName(item.product?.name || '');
        setProductCategoryLabel(item.product?.categoryLabel || 'Catálogo');
        setProductPrice(item.product?.price || '');
        setProductHref(item.product?.href || '/categorias/gorros');
        setProductImageSrc(item.product?.imageSrc || '/cat_gorros.png');
        setIsModalOpen(true);
    };

    const handleSelectCatalogProduct = (product: Product) => {
        const catInfo = CATEGORY_LABELS[product.categoria_slug] || {
            label: 'Catálogo',
            href: `/categorias/${product.categoria_slug || 'gorros'}`,
        };
        const imgs = parseImages(product.image_url);
        const primaryImg = imgs[0] || '/cat_gorros.png';

        setSelectedProductId(String(product.id));
        setProductName(product.name);
        setProductCategoryLabel(catInfo.label);
        setProductPrice(`$${Number(product.price || 0).toFixed(2)}`);
        setProductHref(catInfo.href);
        setProductImageSrc(primaryImg);
    };

    const handlePhotoFiles = async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (!file.type.startsWith('image/')) {
            showToast('error', 'Por favor selecciona una imagen válida (JPG, PNG o WebP).');
            return;
        }
        setIsUploadingPhoto(true);
        try {
            const dataUrl = await compressImageToDataUrl(file, 1000, 0.82);
            setPhotoSrc(dataUrl);
        } catch (err) {
            console.error(err);
            showToast('error', 'No se pudo procesar la foto seleccionada.');
        } finally {
            setIsUploadingPhoto(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!clientName.trim()) {
            showToast('error', 'Ingresa el nombre del cliente.');
            return;
        }
        if (!photoSrc.trim()) {
            showToast('error', 'Sube una fotografía del cliente antes de guardar.');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...(editingItem ? { id: editingItem.id } : {}),
                clientName: clientName.trim(),
                specialty: specialty.trim(),
                location: location.trim(),
                quote: quote.trim(),
                rating,
                photoSrc: photoSrc.trim(),
                product: {
                    ...(selectedProductId ? { productId: selectedProductId } : {}),
                    name: productName.trim() || 'Producto Boheme',
                    categoryLabel: productCategoryLabel.trim() || 'Catálogo',
                    price: productPrice.trim() || 'Ver catálogo',
                    href: productHref.trim() || '/categorias/gorros',
                    imageSrc: productImageSrc.trim() || photoSrc.trim(),
                },
            };

            const res = await fetch('/api/admin/clients', {
                method: editingItem ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Error al guardar el cliente');
            }

            if (Array.isArray(data.clients)) {
                setClients(data.clients);
            }
            setIsModalOpen(false);
            showToast(
                'success',
                editingItem
                    ? 'Cliente actualizado y publicado en la tienda.'
                    : '¡Nuevo cliente agregado! La sección se acomodó automáticamente.'
            );
        } catch (err) {
            console.error(err);
            showToast('error', err instanceof Error ? err.message : 'Error al guardar.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/clients?id=${encodeURIComponent(id)}`, {
                method: 'DELETE',
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Error al eliminar');
            if (Array.isArray(data.clients)) {
                setClients(data.clients);
            }
            setConfirmDeleteId(null);
            showToast('success', 'Cliente eliminado de la galería.');
        } catch (err) {
            console.error(err);
            showToast('error', 'No se pudo eliminar el cliente.');
        } finally {
            setSaving(false);
        }
    };

    const handleMove = async (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= clients.length) return;
        const reordered = [...clients];
        const [moved] = reordered.splice(index, 1);
        reordered.splice(targetIndex, 0, moved);

        setClients(reordered);
        try {
            const res = await fetch('/api/admin/clients', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderedIds: reordered.map((c) => c.id) }),
            });
            const data = await res.json();
            if (res.ok && Array.isArray(data.clients)) {
                setClients(data.clients);
                showToast('success', 'Orden actualizado automáticamente.');
            }
        } catch {
            loadClients();
        }
    };

    // Theme tokens matching AdminPage
    const bgCard = isDark ? 'bg-[#1b1016]' : 'bg-white';
    const bgSubCard = isDark ? 'bg-[#25151e]' : 'bg-[#FFF9F5]';
    const borderDefault = isDark ? 'border-white/10' : 'border-[#FFC99C]/60';
    const textPrimary = isDark ? 'text-white' : 'text-[#5F2142]';
    const textMuted = isDark ? 'text-gray-400' : 'text-gray-600';
    const inputClass = isDark
        ? 'w-full px-3.5 py-2.5 rounded-xl bg-[#120b0f] border border-white/15 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#D86A33]'
        : 'w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:border-[#D86A33]';

    return (
        <div className="space-y-6">
            {/* Header Bar */}
            <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDefault} shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
                <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#D86A33]">
                        <Camera size={14} />
                        <span>Galería de Inicio • Auto-adaptable</span>
                    </div>
                    <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${textPrimary}`}>
                        Nuestros Clientes
                    </h1>
                    <p className={`text-xs sm:text-sm ${textMuted}`}>
                        Agrega fotos de tus clientes y vincula sus productos. La página de inicio se acomoda automáticamente sin importar cuántos agregues.
                    </p>
                    <div className="pt-1">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${isDark ? 'bg-[#D86A33]/20 text-[#FFC99C]' : 'bg-[#FFF4EB] text-[#5F2142] border border-[#FFC99C]'}`}>
                            <Sparkles size={12} className="text-[#D86A33]" />
                            <span>{getAdaptiveLayoutSummary(clients.length)}</span>
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={loadClients}
                        disabled={loading}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border ${borderDefault} text-xs font-bold ${textPrimary} hover:border-[#D86A33] transition-colors cursor-pointer`}
                        title="Recargar lista"
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        <span>Actualizar</span>
                    </button>

                    <a
                        href="/#nuestros-clientes"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border ${borderDefault} text-xs font-bold ${textPrimary} hover:border-[#D86A33] transition-colors`}
                    >
                        <span>Ver en tienda</span>
                        <ExternalLink size={13} />
                    </a>

                    <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#D86A33] hover:bg-[#c25925] text-white text-xs sm:text-sm font-black shadow-lg shadow-[#D86A33]/25 transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                        <Plus size={16} />
                        <span>Agregar Cliente</span>
                    </button>
                </div>
            </div>

            {/* Feedback Banner */}
            {feedback && (
                <div
                    className={`px-4 py-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 ${
                        feedback.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-300'
                    }`}
                >
                    <span className="flex items-center gap-2">
                        {feedback.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                        {feedback.text}
                    </span>
                    <button type="button" onClick={() => setFeedback(null)} className="opacity-70 hover:opacity-100">
                        <X size={15} />
                    </button>
                </div>
            )}

            {/* Clients Grid */}
            {loading ? (
                <div className={`p-12 rounded-3xl ${bgCard} border ${borderDefault} text-center`}>
                    <RefreshCw size={24} className="animate-spin text-[#D86A33] mx-auto mb-2" />
                    <p className={`text-sm font-bold ${textMuted}`}>Cargando galería de clientes...</p>
                </div>
            ) : clients.length === 0 ? (
                <div className={`p-12 rounded-3xl ${bgCard} border ${borderDefault} text-center space-y-3`}>
                    <div className="w-14 h-14 rounded-2xl bg-[#FFF4EB] text-[#D86A33] flex items-center justify-center mx-auto">
                        <Camera size={26} />
                    </div>
                    <h3 className={`text-lg font-black ${textPrimary}`}>Aún no hay clientes publicados</h3>
                    <p className={`text-sm ${textMuted} max-w-md mx-auto`}>
                        Cuando tus clientes te envíen sus fotos por WhatsApp, agrégalos aquí con el producto que usan.
                    </p>
                    <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D86A33] hover:bg-[#c25925] text-white text-xs sm:text-sm font-black cursor-pointer"
                    >
                        <Plus size={16} />
                        <span>Agregar primer cliente</span>
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {clients.map((item, idx) => (
                        <div
                            key={item.id}
                            className={`rounded-3xl ${bgCard} border ${borderDefault} overflow-hidden shadow-xs flex flex-col`}
                        >
                            {/* Photo + Position Badge */}
                            <div className="relative aspect-[4/4] bg-[#FFF4EB] overflow-hidden">
                                <img
                                    src={item.photoSrc}
                                    alt={item.clientName}
                                    className="w-full h-full object-cover"
                                />
                                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#43142e]/85 text-white text-[10px] font-black">
                                    #{idx + 1}
                                </span>
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#43142e]/85 via-[#43142e]/30 to-transparent pt-10 pb-3 px-3.5">
                                    <div className="text-white font-black text-sm leading-tight">
                                        {item.clientName}
                                    </div>
                                    <div className="text-[#FFC99C] text-[11px] font-semibold flex items-center gap-1 mt-0.5">
                                        <span>{item.specialty}</span>
                                        {item.location && (
                                            <>
                                                <span>•</span>
                                                <span className="text-white/80">{item.location}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-0.5 text-[#D86A33]">
                                        {Array.from({ length: 5 }).map((_, starIdx) => (
                                            <Star
                                                key={starIdx}
                                                size={12}
                                                className={starIdx < (item.rating ?? 5) ? 'fill-current' : 'text-gray-300'}
                                            />
                                        ))}
                                    </div>
                                    <p className={`text-xs ${textMuted} line-clamp-3`}>
                                        {item.quote ? `"${item.quote}"` : 'Sin comentario escrito.'}
                                    </p>
                                </div>

                                {/* Linked product summary */}
                                <div className={`p-2.5 rounded-2xl ${bgSubCard} border ${borderDefault} flex items-center gap-2.5`}>
                                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-white shrink-0 border border-[#FFC99C]/50">
                                        <img
                                            src={item.product?.imageSrc || item.photoSrc}
                                            alt={item.product?.name || 'Producto'}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-[9px] font-black uppercase text-[#D86A33] truncate">
                                            {item.product?.categoryLabel || 'Catálogo'}
                                        </div>
                                        <div className={`text-xs font-black truncate ${textPrimary}`}>
                                            {item.product?.name || 'Producto Boheme'}
                                        </div>
                                        <div className="text-[10px] font-bold text-gray-500">
                                            {item.product?.price || ''}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="pt-2 border-t border-gray-100 dark:border-white/10 flex items-center justify-between gap-2">
                                    {/* Reorder */}
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={idx === 0 || saving}
                                            onClick={() => handleMove(idx, -1)}
                                            title="Mover antes"
                                            className={`p-1.5 rounded-lg border ${borderDefault} ${textPrimary} disabled:opacity-30 hover:border-[#D86A33] cursor-pointer`}
                                        >
                                            <ChevronLeft size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={idx === clients.length - 1 || saving}
                                            onClick={() => handleMove(idx, 1)}
                                            title="Mover después"
                                            className={`p-1.5 rounded-lg border ${borderDefault} ${textPrimary} disabled:opacity-30 hover:border-[#D86A33] cursor-pointer`}
                                        >
                                            <ChevronRight size={14} />
                                        </button>
                                    </div>

                                    {confirmDeleteId === item.id ? (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                disabled={saving}
                                                onClick={() => handleDelete(item.id)}
                                                className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-black cursor-pointer"
                                            >
                                                Confirmar
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDeleteId(null)}
                                                className={`px-2 py-1 rounded-lg border ${borderDefault} text-[11px] font-bold ${textMuted} cursor-pointer`}
                                            >
                                                No
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(item)}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border ${borderDefault} ${textPrimary} hover:border-[#D86A33] text-xs font-bold cursor-pointer`}
                                            >
                                                <Edit2 size={13} />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDeleteId(item.id)}
                                                className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 cursor-pointer"
                                                title="Eliminar cliente"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div
                    onClick={() => !saving && setIsModalOpen(false)}
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full max-w-4xl rounded-3xl ${bgCard} border ${borderDefault} shadow-2xl overflow-hidden my-6`}
                    >
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
                            <div>
                                <h2 className={`text-lg sm:text-xl font-black ${textPrimary}`}>
                                    {editingItem ? 'Editar Cliente' : 'Agregar Nuevo Cliente'}
                                </h2>
                                <p className={`text-xs ${textMuted}`}>
                                    Sube la foto compartida por el cliente y asocia el producto que utiliza.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className={`p-2 rounded-xl border ${borderDefault} ${textMuted} hover:text-[#D86A33] cursor-pointer`}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 max-h-[80vh] overflow-y-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Form Fields (Left 7 cols) */}
                                <div className="lg:col-span-7 space-y-5">
                                    {/* Photo Uploader */}
                                    <div className="space-y-2">
                                        <label className={`block text-xs font-black uppercase tracking-wider ${textPrimary}`}>
                                            1. Fotografía del Cliente *
                                        </label>
                                        <div
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setIsDraggingPhoto(true);
                                            }}
                                            onDragLeave={() => setIsDraggingPhoto(false)}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                setIsDraggingPhoto(false);
                                                handlePhotoFiles(e.dataTransfer.files);
                                            }}
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`p-4 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                                                isDraggingPhoto
                                                    ? 'border-[#D86A33] bg-[#FFF4EB]'
                                                    : isDark
                                                        ? 'border-white/20 hover:border-[#D86A33] bg-[#120b0f]'
                                                        : 'border-[#FFC99C] hover:border-[#D86A33] bg-[#FFF9F5]'
                                            }`}
                                        >
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => handlePhotoFiles(e.target.files)}
                                            />
                                            <UploadCloud size={26} className="mx-auto text-[#D86A33] mb-1.5" />
                                            <p className={`text-xs font-black ${textPrimary}`}>
                                                {isUploadingPhoto
                                                    ? 'Optimizando imagen...'
                                                    : photoSrc
                                                        ? 'Haz clic o arrastra otra foto para cambiarla'
                                                        : 'Haz clic o arrastra aquí la foto del cliente'}
                                            </p>
                                            <p className={`text-[11px] ${textMuted} mt-0.5`}>
                                                JPG, PNG o WebP • Se optimiza automáticamente para cargar rápido
                                            </p>
                                        </div>
                                    </div>

                                    {/* Client Info */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <div className="sm:col-span-2">
                                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                                2. Nombre del Cliente *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={clientName}
                                                onChange={(e) => setClientName(e.target.value)}
                                                placeholder="Ej. Dra. María González"
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                                Especialidad / Profesión
                                            </label>
                                            <input
                                                type="text"
                                                value={specialty}
                                                onChange={(e) => setSpecialty(e.target.value)}
                                                placeholder="Ej. Pediatría, Odontología..."
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                                Ciudad / Estado
                                            </label>
                                            <input
                                                type="text"
                                                value={location}
                                                onChange={(e) => setLocation(e.target.value)}
                                                placeholder="Ej. Coro, Falcón"
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    {/* Rating + Quote */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <label className={`text-xs font-black uppercase tracking-wider ${textPrimary}`}>
                                                3. Comentario y Estrellas
                                            </label>
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setRating(star)}
                                                        className="p-0.5 cursor-pointer"
                                                    >
                                                        <Star
                                                            size={18}
                                                            className={
                                                                star <= rating
                                                                    ? 'text-[#D86A33] fill-current'
                                                                    : 'text-gray-300'
                                                            }
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <textarea
                                            rows={3}
                                            value={quote}
                                            onChange={(e) => setQuote(e.target.value)}
                                            placeholder="Ej. Me encantó mi gorro quirúrgico, súper fresco y cómodo para mis guardias..."
                                            className={inputClass}
                                        />
                                    </div>

                                    {/* Linked Product Picker */}
                                    <div className={`p-4 rounded-2xl ${bgSubCard} border ${borderDefault} space-y-3`}>
                                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#D86A33]">
                                            <Package size={14} />
                                            <span>4. Producto que usa (Catálogo Real)</span>
                                        </div>

                                        <div className="relative">
                                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                value={productSearch}
                                                onChange={(e) => setProductSearch(e.target.value)}
                                                placeholder="Buscar producto de tu catálogo para autocompletar..."
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>

                                        {filteredProducts.length > 0 && (
                                            <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                                                {filteredProducts.map((prod) => {
                                                    const imgs = parseImages(prod.image_url);
                                                    const isSelected = selectedProductId === String(prod.id);
                                                    return (
                                                        <button
                                                            key={prod.id}
                                                            type="button"
                                                            onClick={() => handleSelectCatalogProduct(prod)}
                                                            className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all cursor-pointer border ${
                                                                isSelected
                                                                    ? 'border-[#D86A33] bg-[#D86A33]/10'
                                                                    : isDark
                                                                        ? 'border-white/5 hover:border-white/20 bg-[#1b1016]'
                                                                        : 'border-gray-100 hover:border-[#FFC99C] bg-white'
                                                            }`}
                                                        >
                                                            <img
                                                                src={imgs[0] || '/cat_gorros.png'}
                                                                alt={prod.name}
                                                                className="w-8 h-8 rounded-lg object-cover shrink-0 bg-[#FFF4EB]"
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <div className={`text-xs font-bold truncate ${textPrimary}`}>
                                                                    {prod.name}
                                                                </div>
                                                                <div className="text-[10px] text-gray-500">
                                                                    ${Number(prod.price || 0).toFixed(2)} • {CATEGORY_LABELS[prod.categoria_slug]?.label || prod.categoria_slug}
                                                                </div>
                                                            </div>
                                                            {isSelected && <Check size={14} className="text-[#D86A33] shrink-0" />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#FFC99C]/40">
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase mb-1 ${textMuted}`}>
                                                    Nombre visible del producto
                                                </label>
                                                <input
                                                    type="text"
                                                    value={productName}
                                                    onChange={(e) => setProductName(e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase mb-1 ${textMuted}`}>
                                                    Precio / Etiqueta
                                                </label>
                                                <input
                                                    type="text"
                                                    value={productPrice}
                                                    onChange={(e) => setProductPrice(e.target.value)}
                                                    placeholder="Ej. $10.00"
                                                    className={inputClass}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Live Card Preview (Right 5 cols) */}
                                <div className="lg:col-span-5 space-y-3">
                                    <div className={`text-xs font-black uppercase tracking-wider ${textPrimary}`}>
                                        Vista previa en la tienda
                                    </div>

                                    <div className="bg-white rounded-3xl border-2 border-[#FFC99C] shadow-md overflow-hidden max-w-xs mx-auto">
                                        <div className="relative aspect-[4/5] bg-[#FFF4EB] overflow-hidden flex items-center justify-center">
                                            {photoSrc ? (
                                                <img
                                                    src={photoSrc}
                                                    alt="Vista previa"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="text-center p-6 text-gray-400">
                                                    <Camera size={32} className="mx-auto mb-2 text-[#D86A33]/60" />
                                                    <p className="text-xs font-bold">Foto del cliente</p>
                                                </div>
                                            )}
                                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#43142e]/85 via-[#43142e]/35 to-transparent pt-12 pb-3.5 px-4">
                                                <div className="text-white font-black text-base leading-tight">
                                                    {clientName || 'Nombre del Cliente'}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[#FFC99C] text-xs font-semibold mt-0.5">
                                                    <span>{specialty || 'Especialidad'}</span>
                                                    {location && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="inline-flex items-center gap-0.5 text-white/85 font-medium">
                                                                <MapPin size={11} />
                                                                {location}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-4 space-y-3">
                                            <div className="flex items-center gap-0.5 text-[#D86A33]">
                                                {Array.from({ length: 5 }).map((_, starIdx) => (
                                                    <Star
                                                        key={starIdx}
                                                        size={13}
                                                        className={starIdx < rating ? 'fill-current' : 'text-[#FFC99C]'}
                                                    />
                                                ))}
                                            </div>
                                            <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                                                &ldquo;{quote || 'Aquí aparecerá el comentario o experiencia del cliente.'}&rdquo;
                                            </p>
                                            <div className="flex items-center gap-2.5 pt-3 border-t border-[#FFC99C]/50">
                                                <img
                                                    src={productImageSrc || photoSrc || '/cat_gorros.png'}
                                                    alt={productName}
                                                    className="w-10 h-10 rounded-xl object-cover bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <span className="block text-[9px] font-black uppercase text-[#D86A33]">
                                                        {productCategoryLabel || 'Catálogo'}
                                                    </span>
                                                    <span className="block text-xs font-black text-[#5F2142] truncate">
                                                        {productName || 'Producto Boheme'}
                                                    </span>
                                                    <span className="block text-[10px] font-bold text-gray-500">
                                                        {productPrice || 'Ver catálogo'}
                                                    </span>
                                                </div>
                                                <span className="w-7 h-7 rounded-full bg-[#FFF4EB] text-[#D86A33] flex items-center justify-center shrink-0">
                                                    <ArrowUpRight size={14} />
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/10 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setIsModalOpen(false)}
                                    className={`px-5 py-2.5 rounded-2xl border ${borderDefault} text-xs font-bold ${textMuted} hover:border-[#D86A33] cursor-pointer`}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || isUploadingPhoto}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[#D86A33] hover:bg-[#c25925] disabled:opacity-50 text-white text-xs sm:text-sm font-black shadow-lg shadow-[#D86A33]/25 cursor-pointer"
                                >
                                    {saving ? (
                                        <>
                                            <RefreshCw size={15} className="animate-spin" />
                                            <span>Guardando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Check size={15} />
                                            <span>{editingItem ? 'Guardar Cambios' : 'Publicar Cliente'}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
