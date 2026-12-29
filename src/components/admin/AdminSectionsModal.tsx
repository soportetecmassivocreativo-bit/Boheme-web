'use client';

import { useState, useRef } from 'react';
import {
    X,
    Plus,
    Edit2,
    Trash2,
    Check,
    ChevronUp,
    ChevronDown,
    UploadCloud,
    Layers,
    AlertCircle,
    RefreshCw,
    ExternalLink,
} from 'lucide-react';
import type { CategoryInfo } from '@/lib/db';

interface AdminSectionsModalProps {
    isOpen: boolean;
    isDark: boolean;
    sections: CategoryInfo[];
    initialEditingSlug?: string | null;
    initialCreateMode?: boolean;
    productCounts: Record<string, number>;
    onClose: () => void;
    onSectionsChanged: (sections: CategoryInfo[], categories: Record<string, CategoryInfo>) => void;
}

const EMOJI_PRESETS = ['📓', '✏️', '🧢', '🎀', '🩺', '⚡', '✨', '🥼', '💼', '🎁', '🧴', '🛍️', '📌', '🎨'];

const COVER_PRESETS = [
    { label: 'Gorros', url: '/cat_gorros.png' },
    { label: 'Accesorios / Papelería', url: '/cat_accesorios.png' },
    { label: 'Equipos Médicos', url: '/cat_equipos.png' },
    { label: 'Estilo Boheme', url: '/hero_bg.png' },
];

async function compressCoverToDataUrl(file: File, maxDim = 900, quality = 0.82): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Imagen inválida.'));
            img.onload = () => {
                let { width, height } = img;
                if (width > maxDim || height > maxDim) {
                    if (width > height) {
                        height = Math.round((height * maxDim) / width);
                        width = maxDim;
                    } else {
                        width = Math.round((width * maxDim) / height);
                        height = maxDim;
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
                    resolve(canvas.toDataURL('image/jpeg', quality));
                } catch {
                    resolve(String(reader.result));
                }
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    });
}

export default function AdminSectionsModal({
    isOpen,
    isDark,
    sections,
    initialEditingSlug = null,
    initialCreateMode = false,
    productCounts,
    onClose,
    onSectionsChanged,
}: AdminSectionsModalProps) {
    const initialSection = initialEditingSlug
        ? sections.find((s) => s.id === initialEditingSlug) || null
        : null;

    const [mode, setMode] = useState<'list' | 'create' | 'edit'>(
        initialSection ? 'edit' : initialCreateMode ? 'create' : 'list'
    );
    const [editingSlug, setEditingSlug] = useState<string | null>(initialSection?.id || null);

    // Form fields
    const [title, setTitle] = useState(initialSection?.title || '');
    const [navLabel, setNavLabel] = useState(initialSection?.navLabel || initialSection?.title || '');
    const [subtitle, setSubtitle] = useState(initialSection?.subtitle || '');
    const [description, setDescription] = useState(initialSection?.description || '');
    const [tag, setTag] = useState(initialSection?.tag || '');
    const [priceNote, setPriceNote] = useState(initialSection?.priceNote || 'Explorar');
    const [icon, setIcon] = useState(initialSection?.icon || '📓');
    const [image, setImage] = useState(initialSection?.image || '/cat_accesorios.png');

    const [saving, setSaving] = useState(false);
    const [uploadingImg, setUploadingImg] = useState(false);
    const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const openCreateForm = () => {
        setFeedback(null);
        setEditingSlug(null);
        setTitle('');
        setNavLabel('');
        setSubtitle('');
        setDescription('');
        setTag('');
        setPriceNote('Explorar');
        setIcon('📓');
        setImage('/cat_accesorios.png');
        setMode('create');
    };

    const openEditForm = (sec: CategoryInfo) => {
        setFeedback(null);
        setEditingSlug(sec.id);
        setTitle(sec.title);
        setNavLabel(sec.navLabel || sec.title);
        setSubtitle(sec.subtitle || '');
        setDescription(sec.description || '');
        setTag(sec.tag || '');
        setPriceNote(sec.priceNote || 'Explorar');
        setIcon(sec.icon || '✨');
        setImage(sec.image || '/cat_accesorios.png');
        setMode('edit');
    };

    const handleUploadCover = async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (!file.type.startsWith('image/')) {
            setFeedback({ type: 'error', text: 'Selecciona una imagen válida (JPG, PNG o WebP).' });
            return;
        }
        setUploadingImg(true);
        try {
            const compressed = await compressCoverToDataUrl(file);
            setImage(compressed);
        } catch {
            setFeedback({ type: 'error', text: 'No se pudo procesar la imagen.' });
        } finally {
            setUploadingImg(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanTitle = title.trim();
        if (!cleanTitle) {
            setFeedback({ type: 'error', text: 'El nombre de la sección es obligatorio.' });
            return;
        }

        setSaving(true);
        setFeedback(null);
        try {
            const payload = {
                ...(mode === 'edit' && editingSlug ? { slug: editingSlug } : {}),
                title: cleanTitle,
                navLabel: navLabel.trim() || cleanTitle,
                subtitle: subtitle.trim() || 'Diseños exclusivos Boheme',
                description:
                    description.trim() ||
                    `Explora nuestra colección de ${cleanTitle.toLowerCase()} diseñada para acompañarte en tu jornada diaria.`,
                tag: tag.trim() || `★ ${(navLabel.trim() || cleanTitle).toUpperCase()}`,
                priceNote: priceNote.trim() || 'Explorar',
                icon: icon.trim() || '✨',
                image: image.trim() || '/cat_accesorios.png',
            };

            const res = await fetch('/api/admin/sections', {
                method: mode === 'edit' ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'No se pudo guardar la sección.');
            }

            if (Array.isArray(data.sections) && data.categories) {
                onSectionsChanged(data.sections, data.categories);
            }
            setFeedback({
                type: 'success',
                text:
                    mode === 'edit'
                        ? `Sección "${cleanTitle}" actualizada en toda la tienda.`
                        : `¡Nueva sección "${cleanTitle}" creada y publicada!`,
            });
            setMode('list');
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err instanceof Error ? err.message : 'Error al guardar la sección.',
            });
        } finally {
            setSaving(false);
        }
    };

    const handleReorder = async (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= sections.length) return;
        const copy = [...sections];
        const [moved] = copy.splice(index, 1);
        copy.splice(target, 0, moved);

        setSaving(true);
        try {
            const res = await fetch('/api/admin/sections', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderedSlugs: copy.map((s) => s.id) }),
            });
            const data = await res.json();
            if (res.ok && Array.isArray(data.sections) && data.categories) {
                onSectionsChanged(data.sections, data.categories);
                setFeedback({ type: 'success', text: 'Orden de secciones actualizado.' });
            }
        } catch {
            setFeedback({ type: 'error', text: 'Error al reordenar las secciones.' });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (slug: string) => {
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch(`/api/admin/sections?slug=${encodeURIComponent(slug)}`, {
                method: 'DELETE',
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'No se pudo eliminar la sección.');
            }
            if (Array.isArray(data.sections) && data.categories) {
                onSectionsChanged(data.sections, data.categories);
            }
            setConfirmDeleteSlug(null);
            setFeedback({ type: 'success', text: 'Sección eliminada correctamente.' });
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err instanceof Error ? err.message : 'Error al eliminar.',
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

    return (
        <div
            onClick={() => !saving && onClose()}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-3xl rounded-3xl ${bgCard} border ${borderDef} shadow-2xl overflow-hidden my-6`}
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#FFF4EB] text-[#D86A33] flex items-center justify-center shrink-0">
                            <Layers size={20} />
                        </div>
                        <div>
                            <h2 className={`text-lg font-black ${textPrimary}`}>
                                {mode === 'create'
                                    ? 'Crear Nueva Sección'
                                    : mode === 'edit'
                                        ? 'Editar Sección'
                                        : 'Gestionar Secciones de la Tienda'}
                            </h2>
                            <p className={`text-xs ${textMuted}`}>
                                {mode === 'list'
                                    ? 'Agrega nuevas secciones o edita los nombres y portadas de las ya creadas.'
                                    : 'Los cambios se aplican automáticamente en el menú, inicio, catálogo y admin.'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className={`p-2 rounded-xl border ${borderDef} ${textMuted} hover:text-[#D86A33] cursor-pointer`}
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 max-h-[78vh] overflow-y-auto space-y-5">
                    {feedback && (
                        <div
                            className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                                feedback.type === 'success'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                                    : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-300'
                            }`}
                        >
                            {feedback.type === 'success' ? <Check size={15} /> : <AlertCircle size={15} />}
                            <span>{feedback.text}</span>
                        </div>
                    )}

                    {mode === 'list' ? (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-3">
                                <span className={`text-xs font-black uppercase tracking-wider ${textMuted}`}>
                                    {sections.length} secciones activas
                                </span>
                                <button
                                    type="button"
                                    onClick={openCreateForm}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D86A33] hover:bg-[#c25925] text-white text-xs font-black shadow-md shadow-[#D86A33]/25 cursor-pointer"
                                >
                                    <Plus size={15} />
                                    <span>Nueva Sección</span>
                                </button>
                            </div>

                            <div className="space-y-2.5">
                                {sections.map((sec, idx) => {
                                    const prodCount = productCounts[sec.id] || 0;
                                    return (
                                        <div
                                            key={sec.id}
                                            className={`p-3.5 rounded-2xl ${bgSub} border ${borderDef} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-[#FFC99C]/60 shrink-0 relative">
                                                    <img
                                                        src={sec.image || '/cat_accesorios.png'}
                                                        alt={sec.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <span className="absolute bottom-0 right-0 bg-white/90 text-xs px-1 rounded-tl-md">
                                                        {sec.icon || '✨'}
                                                    </span>
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={`font-black text-sm ${textPrimary} truncate`}>
                                                            {sec.title}
                                                        </span>
                                                        <span className="px-2 py-0.5 rounded-full bg-[#D86A33]/10 text-[#D86A33] text-[10px] font-black">
                                                            Menú: {sec.navLabel || sec.title}
                                                        </span>
                                                        {sec.isSystem && (
                                                            <span className="px-2 py-0.5 rounded-full bg-[#5F2142]/10 text-[#5F2142] dark:bg-[#FFC99C]/15 dark:text-[#FFC99C] text-[10px] font-bold">
                                                                Base (editable)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className={`text-[11px] ${textMuted} flex items-center gap-2 mt-0.5`}>
                                                        <span>/categorias/{sec.id}</span>
                                                        <span>•</span>
                                                        <span>{prodCount} {prodCount === 1 ? 'producto' : 'productos'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                                <button
                                                    type="button"
                                                    disabled={idx === 0 || saving}
                                                    onClick={() => handleReorder(idx, -1)}
                                                    title="Subir"
                                                    className={`p-1.5 rounded-lg border ${borderDef} ${textPrimary} disabled:opacity-30 hover:border-[#D86A33] cursor-pointer`}
                                                >
                                                    <ChevronUp size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={idx === sections.length - 1 || saving}
                                                    onClick={() => handleReorder(idx, 1)}
                                                    title="Bajar"
                                                    className={`p-1.5 rounded-lg border ${borderDef} ${textPrimary} disabled:opacity-30 hover:border-[#D86A33] cursor-pointer`}
                                                >
                                                    <ChevronDown size={14} />
                                                </button>

                                                <a
                                                    href={`/categorias/${sec.id}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="Abrir sección en tienda"
                                                    className={`p-1.5 rounded-lg border ${borderDef} ${textMuted} hover:text-[#D86A33]`}
                                                >
                                                    <ExternalLink size={14} />
                                                </a>

                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(sec)}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black cursor-pointer"
                                                >
                                                    <Edit2 size={12} />
                                                    <span>Editar</span>
                                                </button>

                                                {!sec.isSystem && (
                                                    confirmDeleteSlug === sec.id ? (
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                type="button"
                                                                disabled={saving}
                                                                onClick={() => handleDelete(sec.id)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-black cursor-pointer"
                                                            >
                                                                Sí
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setConfirmDeleteSlug(null)}
                                                                className={`px-2 py-1.5 rounded-lg border ${borderDef} text-[11px] font-bold ${textMuted} cursor-pointer`}
                                                            >
                                                                No
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => setConfirmDeleteSlug(sec.id)}
                                                            title="Eliminar sección"
                                                            className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 cursor-pointer"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Nombre de la Sección *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={title}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setTitle(val);
                                            if (mode === 'create') {
                                                setNavLabel(val);
                                            }
                                        }}
                                        placeholder="Ej. Papelería, Uniformes, Libretas..."
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Nombre Corto en Menú Superior
                                    </label>
                                    <input
                                        type="text"
                                        value={navLabel}
                                        onChange={(e) => setNavLabel(e.target.value)}
                                        placeholder="Ej. Papelería"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Subtítulo (Tarjeta de Inicio)
                                    </label>
                                    <input
                                        type="text"
                                        value={subtitle}
                                        onChange={(e) => setSubtitle(e.target.value)}
                                        placeholder="Ej. Agendas, libretas & bloques"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Texto de Precio / Acción
                                    </label>
                                    <input
                                        type="text"
                                        value={priceNote}
                                        onChange={(e) => setPriceNote(e.target.value)}
                                        placeholder="Ej. Desde $3 o Explorar"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                    Descripción de la Sección
                                </label>
                                <textarea
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Texto descriptivo que aparecerá en el encabezado de la sección..."
                                    className={inputClass}
                                />
                            </div>

                            {/* Icon picker */}
                            <div className="space-y-1.5">
                                <label className={`block text-xs font-black uppercase tracking-wider ${textPrimary}`}>
                                    Ícono en el Panel Admin
                                </label>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {EMOJI_PRESETS.map((em) => (
                                        <button
                                            key={em}
                                            type="button"
                                            onClick={() => setIcon(em)}
                                            className={`w-9 h-9 rounded-xl border text-base flex items-center justify-center transition-all cursor-pointer ${
                                                icon === em
                                                    ? 'border-[#D86A33] bg-[#FFF4EB] scale-105'
                                                    : `${borderDef} hover:border-[#D86A33]`
                                            }`}
                                        >
                                            {em}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Cover image selector / upload */}
                            <div className="space-y-2">
                                <label className={`block text-xs font-black uppercase tracking-wider ${textPrimary}`}>
                                    Imagen de Portada (Inicio)
                                </label>
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#FFC99C] bg-[#FFF4EB] shrink-0">
                                        <img src={image} alt="Portada" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 flex-1">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => handleUploadCover(e.target.files)}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={uploadingImg}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black cursor-pointer"
                                        >
                                            <UploadCloud size={14} />
                                            <span>{uploadingImg ? 'Subiendo...' : 'Subir foto propia'}</span>
                                        </button>
                                        {COVER_PRESETS.map((preset) => (
                                            <button
                                                key={preset.url}
                                                type="button"
                                                onClick={() => setImage(preset.url)}
                                                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                                                    image === preset.url
                                                        ? 'border-[#D86A33] bg-[#FFF4EB] text-[#D86A33]'
                                                        : `${borderDef} ${textMuted}`
                                                }`}
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="pt-4 border-t border-gray-100 dark:border-white/10 flex items-center justify-between gap-3">
                                <button
                                    type="button"
                                    onClick={() => setMode('list')}
                                    className={`px-4 py-2 rounded-xl border ${borderDef} text-xs font-bold ${textMuted} hover:border-[#D86A33] cursor-pointer`}
                                >
                                    ← Volver a la lista
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || uploadingImg}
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
                                            <span>{mode === 'edit' ? 'Guardar Cambios' : 'Crear Sección'}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
