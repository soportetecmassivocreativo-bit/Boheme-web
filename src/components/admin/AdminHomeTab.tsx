'use client';

import { useState, useEffect, useRef } from 'react';
import {
    LayoutTemplate,
    Plus,
    Trash2,
    Check,
    AlertCircle,
    RefreshCw,
    UploadCloud,
    ExternalLink,
    Sparkles,
    Edit2,
    ChevronUp,
    ChevronDown,
    Layers,
} from 'lucide-react';
import type { CategoryInfo } from '@/lib/db';
import {
    HomeConfig,
    HomeSatelliteCard,
    DEFAULT_HOME_CONFIG,
} from '@/lib/homeConfig';

interface AdminHomeTabProps {
    isDark: boolean;
    sections: CategoryInfo[];
    onOpenEditSection: (slug: string) => void;
    onOpenCreateSection: () => void;
}

const IMAGE_PRESETS = [
    { label: 'Gorro', url: '/cat_gorros.png' },
    { label: 'Accesorios / Lanyards', url: '/cat_accesorios.png' },
    { label: 'Equipos Médicos', url: '/cat_equipos.png' },
    { label: 'Estilo Boheme', url: '/hero_bg.png' },
];

async function compressHomeImage(file: File, maxDim = 960, quality = 0.82): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Formato inválido.'));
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

export default function AdminHomeTab({
    isDark,
    sections,
    onOpenEditSection,
    onOpenCreateSection,
}: AdminHomeTabProps) {
    const [config, setConfig] = useState<HomeConfig>(DEFAULT_HOME_CONFIG);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [newWordInput, setNewWordInput] = useState('');
    const [newMarqueeInput, setNewMarqueeInput] = useState('');
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const mainImgInputRef = useRef<HTMLInputElement>(null);

    const loadConfig = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/home-config', { cache: 'no-store' });
            const data = await res.json();
            if (res.ok && data.config) {
                setConfig(data.config);
            }
        } catch {
            setFeedback({ type: 'error', text: 'No se pudo cargar la configuración de inicio.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadConfig();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch('/api/home-config', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'No se pudo guardar.');
            if (data.config) setConfig(data.config);
            setFeedback({
                type: 'success',
                text: '¡Cambios guardados! La página de inicio se actualizó automáticamente.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err instanceof Error ? err.message : 'Error al guardar.',
            });
        } finally {
            setSaving(false);
        }
    };

    const handleAddRotatingWord = () => {
        const w = newWordInput.trim();
        if (!w) return;
        setConfig((prev) => ({
            ...prev,
            hero: {
                ...prev.hero,
                rotatingWords: [...prev.hero.rotatingWords, w],
            },
        }));
        setNewWordInput('');
    };

    const handleRemoveRotatingWord = (idx: number) => {
        setConfig((prev) => {
            if (prev.hero.rotatingWords.length <= 1) return prev;
            return {
                ...prev,
                hero: {
                    ...prev.hero,
                    rotatingWords: prev.hero.rotatingWords.filter((_, i) => i !== idx),
                },
            };
        });
    };

    const handleUploadMainCardImage = async (files: FileList | null) => {
        if (!files || !files[0]) return;
        try {
            const dataUrl = await compressHomeImage(files[0]);
            setConfig((prev) => ({
                ...prev,
                hero: {
                    ...prev.hero,
                    mainCard: { ...prev.hero.mainCard, imageSrc: dataUrl },
                },
            }));
        } catch {
            setFeedback({ type: 'error', text: 'No se pudo procesar la imagen.' });
        }
    };

    const handleAddSatelliteCard = () => {
        const firstSection = sections[0];
        const newCard: HomeSatelliteCard = {
            id: `sat-${Date.now()}`,
            imageSrc: '/cat_accesorios.png',
            imageAlt: 'Nuevo producto destacado',
            badge: '✦ DESTACADO',
            title: firstSection?.title || 'Nuevo Destacado',
            priceTag: 'Desde $5.00',
            href: firstSection ? `/categorias/${firstSection.id}` : '/categorias/gorros',
        };
        setConfig((prev) => ({
            ...prev,
            hero: {
                ...prev.hero,
                satelliteCards: [...prev.hero.satelliteCards, newCard],
            },
        }));
    };

    const handleUpdateSatelliteCard = (idx: number, patch: Partial<HomeSatelliteCard>) => {
        setConfig((prev) => {
            const next = [...prev.hero.satelliteCards];
            next[idx] = { ...next[idx], ...patch };
            return { ...prev, hero: { ...prev.hero, satelliteCards: next } };
        });
    };

    const handleRemoveSatelliteCard = (idx: number) => {
        setConfig((prev) => ({
            ...prev,
            hero: {
                ...prev.hero,
                satelliteCards: prev.hero.satelliteCards.filter((_, i) => i !== idx),
            },
        }));
    };

    const handleMoveSatelliteCard = (idx: number, dir: -1 | 1) => {
        const target = idx + dir;
        if (target < 0 || target >= config.hero.satelliteCards.length) return;
        setConfig((prev) => {
            const next = [...prev.hero.satelliteCards];
            const [moved] = next.splice(idx, 1);
            next.splice(target, 0, moved);
            return { ...prev, hero: { ...prev.hero, satelliteCards: next } };
        });
    };

    const handleUploadSatImage = async (idx: number, files: FileList | null) => {
        if (!files || !files[0]) return;
        try {
            const dataUrl = await compressHomeImage(files[0], 640, 0.82);
            handleUpdateSatelliteCard(idx, { imageSrc: dataUrl });
        } catch {
            setFeedback({ type: 'error', text: 'No se pudo procesar la imagen.' });
        }
    };

    const handleAddMarqueeItem = () => {
        const txt = newMarqueeInput.trim();
        if (!txt) return;
        setConfig((prev) => ({
            ...prev,
            marqueeItems: [...prev.marqueeItems, txt.toUpperCase()],
        }));
        setNewMarqueeInput('');
    };

    const handleRemoveMarqueeItem = (idx: number) => {
        setConfig((prev) => {
            if (prev.marqueeItems.length <= 1) return prev;
            return {
                ...prev,
                marqueeItems: prev.marqueeItems.filter((_, i) => i !== idx),
            };
        });
    };

    const bgCard = isDark ? 'bg-[#1b1016]' : 'bg-white';
    const bgSub = isDark ? 'bg-[#25151e]' : 'bg-[#FFF9F5]';
    const borderDef = isDark ? 'border-white/10' : 'border-[#FFC99C]/70';
    const textPrimary = isDark ? 'text-white' : 'text-[#5F2142]';
    const textMuted = isDark ? 'text-gray-400' : 'text-gray-600';
    const inputClass = isDark
        ? 'w-full px-3.5 py-2 rounded-xl bg-[#120b0f] border border-white/15 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#D86A33]'
        : 'w-full px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:border-[#D86A33]';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
                <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#D86A33]">
                        <LayoutTemplate size={14} />
                        <span>Editor Visual de Portada</span>
                    </div>
                    <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${textPrimary}`}>
                        Página de Inicio
                    </h1>
                    <p className={`text-xs sm:text-sm ${textMuted}`}>
                        Modifica textos, precios, imágenes, tarjetas destacadas, cinta animada y tarjetas de Colección Boheme directamente desde aquí.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border ${borderDef} text-xs font-bold ${textPrimary} hover:border-[#D86A33]`}
                    >
                        <span>Ver Inicio</span>
                        <ExternalLink size={13} />
                    </a>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || loading}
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
                                <span>Guardar Cambios de Inicio</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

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

            {loading ? (
                <div className={`p-12 rounded-3xl ${bgCard} border ${borderDef} text-center`}>
                    <RefreshCw size={24} className="animate-spin text-[#D86A33] mx-auto mb-2" />
                    <p className={`text-sm font-bold ${textMuted}`}>Cargando configuración de inicio...</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* BLOCK 1: HERO TEXTS & CTA */}
                    <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-5`}>
                        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-white/10">
                            <Sparkles size={16} className="text-[#D86A33]" />
                            <h2 className={`text-base sm:text-lg font-black ${textPrimary}`}>
                                1. Textos y Botón Principal (Hero)
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                    Inicio del título
                                </label>
                                <input
                                    type="text"
                                    value={config.hero.titlePrefix}
                                    onChange={(e) =>
                                        setConfig((prev) => ({
                                            ...prev,
                                            hero: { ...prev.hero, titlePrefix: e.target.value },
                                        }))
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                    Segunda línea del título
                                </label>
                                <input
                                    type="text"
                                    value={config.hero.titleConnector}
                                    onChange={(e) =>
                                        setConfig((prev) => ({
                                            ...prev,
                                            hero: { ...prev.hero, titleConnector: e.target.value },
                                        }))
                                    }
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Rotating words */}
                        <div className="space-y-2">
                            <label className={`block text-xs font-black uppercase tracking-wider ${textPrimary}`}>
                                Palabras rotativas en el recuadro naranja
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                                {config.hero.rotatingWords.map((word, idx) => (
                                    <span
                                        key={`${word}-${idx}`}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${borderDef} ${bgSub} text-xs font-black ${textPrimary}`}
                                    >
                                        <span>{word}</span>
                                        {config.hero.rotatingWords.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveRotatingWord(idx)}
                                                className="text-red-500 hover:text-red-700 cursor-pointer"
                                                title="Eliminar palabra"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        )}
                                    </span>
                                ))}
                            </div>
                            <div className="flex items-center gap-2 max-w-md">
                                <input
                                    type="text"
                                    value={newWordInput}
                                    onChange={(e) => setNewWordInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddRotatingWord();
                                        }
                                    }}
                                    placeholder="Agregar otra palabra (ej. creatividad)"
                                    className={inputClass}
                                />
                                <button
                                    type="button"
                                    onClick={handleAddRotatingWord}
                                    className="px-4 py-2 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black shrink-0 cursor-pointer"
                                >
                                    + Agregar
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                Subtítulo / Descripción
                            </label>
                            <textarea
                                rows={2}
                                value={config.hero.subtitle}
                                onChange={(e) =>
                                    setConfig((prev) => ({
                                        ...prev,
                                        hero: { ...prev.hero, subtitle: e.target.value },
                                    }))
                                }
                                className={inputClass}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                    Texto del botón principal
                                </label>
                                <input
                                    type="text"
                                    value={config.hero.ctaLabel}
                                    onChange={(e) =>
                                        setConfig((prev) => ({
                                            ...prev,
                                            hero: { ...prev.hero, ctaLabel: e.target.value },
                                        }))
                                    }
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                    Destino del botón principal
                                </label>
                                <select
                                    value={config.hero.ctaHref}
                                    onChange={(e) =>
                                        setConfig((prev) => ({
                                            ...prev,
                                            hero: { ...prev.hero, ctaHref: e.target.value },
                                        }))
                                    }
                                    className={inputClass}
                                >
                                    {sections.map((s) => (
                                        <option key={s.id} value={`/categorias/${s.id}`}>
                                            Sección: {s.title} (/categorias/{s.id})
                                        </option>
                                    ))}
                                    <option value="/#favoritos-boheme">Bajar a Colección Boheme</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* BLOCK 2: HERO MAIN FEATURED CARD */}
                    <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-5`}>
                        <div className="pb-3 border-b border-gray-100 dark:border-white/10">
                            <h2 className={`text-base sm:text-lg font-black ${textPrimary}`}>
                                2. Tarjeta Protagonista del Inicio (Derecha)
                            </h2>
                            <p className={`text-xs ${textMuted}`}>
                                Cambia la fotografía principal, el título, el subtítulo y el precio mostrado en el Hero.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                            <div className="md:col-span-4 space-y-2.5">
                                <div className="aspect-square rounded-2xl overflow-hidden border-2 border-[#FFC99C] bg-[#FFF4EB]">
                                    <img
                                        src={config.hero.mainCard.imageSrc}
                                        alt={config.hero.mainCard.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <input
                                    ref={mainImgInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleUploadMainCardImage(e.target.files)}
                                />
                                <button
                                    type="button"
                                    onClick={() => mainImgInputRef.current?.click()}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black cursor-pointer"
                                >
                                    <UploadCloud size={14} />
                                    <span>Subir Nueva Foto</span>
                                </button>
                                <div className="flex flex-wrap gap-1.5">
                                    {IMAGE_PRESETS.map((p) => (
                                        <button
                                            key={p.url}
                                            type="button"
                                            onClick={() =>
                                                setConfig((prev) => ({
                                                    ...prev,
                                                    hero: {
                                                        ...prev.hero,
                                                        mainCard: { ...prev.hero.mainCard, imageSrc: p.url },
                                                    },
                                                }))
                                            }
                                            className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                                                config.hero.mainCard.imageSrc === p.url
                                                    ? 'border-[#D86A33] bg-[#FFF4EB] text-[#D86A33]'
                                                    : `${borderDef} ${textMuted}`
                                            }`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Título de la tarjeta
                                    </label>
                                    <input
                                        type="text"
                                        value={config.hero.mainCard.title}
                                        onChange={(e) =>
                                            setConfig((prev) => ({
                                                ...prev,
                                                hero: {
                                                    ...prev.hero,
                                                    mainCard: { ...prev.hero.mainCard, title: e.target.value },
                                                },
                                            }))
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Precio mostrado
                                    </label>
                                    <input
                                        type="text"
                                        value={config.hero.mainCard.priceTag}
                                        onChange={(e) =>
                                            setConfig((prev) => ({
                                                ...prev,
                                                hero: {
                                                    ...prev.hero,
                                                    mainCard: { ...prev.hero.mainCard, priceTag: e.target.value },
                                                },
                                            }))
                                        }
                                        placeholder="Ej. Desde $8.00"
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Subtítulo
                                    </label>
                                    <input
                                        type="text"
                                        value={config.hero.mainCard.subtitle}
                                        onChange={(e) =>
                                            setConfig((prev) => ({
                                                ...prev,
                                                hero: {
                                                    ...prev.hero,
                                                    mainCard: { ...prev.hero.mainCard, subtitle: e.target.value },
                                                },
                                            }))
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={`block text-xs font-black uppercase tracking-wider mb-1 ${textPrimary}`}>
                                        Enlace al hacer clic
                                    </label>
                                    <select
                                        value={config.hero.mainCard.href}
                                        onChange={(e) =>
                                            setConfig((prev) => ({
                                                ...prev,
                                                hero: {
                                                    ...prev.hero,
                                                    mainCard: { ...prev.hero.mainCard, href: e.target.value },
                                                },
                                            }))
                                        }
                                        className={inputClass}
                                    >
                                        {sections.map((s) => (
                                            <option key={s.id} value={`/categorias/${s.id}`}>
                                                {s.title} (/categorias/{s.id})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BLOCK 3: HERO SATELLITE MINI-CARDS (ADD / EDIT / DELETE) */}
                    <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-white/10">
                            <div>
                                <h2 className={`text-base sm:text-lg font-black ${textPrimary}`}>
                                    3. Tarjetas Secundarias del Inicio ({config.hero.satelliteCards.length})
                                </h2>
                                <p className={`text-xs ${textMuted}`}>
                                    Agrega, modifica o elimina las mini-tarjetas destacadas debajo de la foto principal.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleAddSatelliteCard}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black cursor-pointer"
                            >
                                <Plus size={14} />
                                <span>Agregar Tarjeta</span>
                            </button>
                        </div>

                        {config.hero.satelliteCards.length === 0 ? (
                            <p className={`text-xs ${textMuted} text-center py-4`}>
                                No hay tarjetas secundarias. Haz clic en &ldquo;Agregar Tarjeta&rdquo; para añadir una.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {config.hero.satelliteCards.map((card, idx) => (
                                    <div
                                        key={card.id}
                                        className={`p-4 rounded-2xl ${bgSub} border ${borderDef} space-y-3`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-black uppercase text-[#D86A33]">
                                                Tarjeta #{idx + 1}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    disabled={idx === 0}
                                                    onClick={() => handleMoveSatelliteCard(idx, -1)}
                                                    className={`p-1 rounded-lg border ${borderDef} disabled:opacity-30 cursor-pointer`}
                                                >
                                                    <ChevronUp size={13} />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={idx === config.hero.satelliteCards.length - 1}
                                                    onClick={() => handleMoveSatelliteCard(idx, 1)}
                                                    className={`p-1 rounded-lg border ${borderDef} disabled:opacity-30 cursor-pointer`}
                                                >
                                                    <ChevronDown size={13} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveSatelliteCard(idx)}
                                                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                                                    title="Eliminar tarjeta"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <img
                                                src={card.imageSrc}
                                                alt={card.title}
                                                className="w-16 h-16 rounded-xl object-cover border border-[#FFC99C] shrink-0 bg-white"
                                            />
                                            <div className="flex-1 space-y-1.5">
                                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-[11px] font-black cursor-pointer">
                                                    <UploadCloud size={12} />
                                                    <span>Cambiar foto</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => handleUploadSatImage(idx, e.target.files)}
                                                    />
                                                </label>
                                                <div className="flex flex-wrap gap-1">
                                                    {IMAGE_PRESETS.map((p) => (
                                                        <button
                                                            key={p.url}
                                                            type="button"
                                                            onClick={() => handleUpdateSatelliteCard(idx, { imageSrc: p.url })}
                                                            className="px-1.5 py-0.5 rounded border border-gray-200 dark:border-white/10 text-[9px] font-bold cursor-pointer"
                                                        >
                                                            {p.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2.5">
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase mb-0.5 ${textMuted}`}>
                                                    Etiqueta superior
                                                </label>
                                                <input
                                                    type="text"
                                                    value={card.badge}
                                                    onChange={(e) => handleUpdateSatelliteCard(idx, { badge: e.target.value })}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase mb-0.5 ${textMuted}`}>
                                                    Título
                                                </label>
                                                <input
                                                    type="text"
                                                    value={card.title}
                                                    onChange={(e) => handleUpdateSatelliteCard(idx, { title: e.target.value })}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase mb-0.5 ${textMuted}`}>
                                                    Precio / Texto
                                                </label>
                                                <input
                                                    type="text"
                                                    value={card.priceTag}
                                                    onChange={(e) => handleUpdateSatelliteCard(idx, { priceTag: e.target.value })}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={`block text-[10px] font-black uppercase mb-0.5 ${textMuted}`}>
                                                    Enlace
                                                </label>
                                                <select
                                                    value={card.href}
                                                    onChange={(e) => handleUpdateSatelliteCard(idx, { href: e.target.value })}
                                                    className={inputClass}
                                                >
                                                    {sections.map((s) => (
                                                        <option key={s.id} value={`/categorias/${s.id}`}>
                                                            {s.title}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* BLOCK 4: ORANGE MARQUEE TEXTS */}
                    <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-4`}>
                        <div className="pb-3 border-b border-gray-100 dark:border-white/10">
                            <h2 className={`text-base sm:text-lg font-black ${textPrimary}`}>
                                4. Frases de la Cinta Naranja Animada
                            </h2>
                            <p className={`text-xs ${textMuted}`}>
                                Agrega o elimina las frases que se desplazan en las cintas naranjas de la página de inicio.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {config.marqueeItems.map((phrase, idx) => (
                                <span
                                    key={`${phrase}-${idx}`}
                                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#D86A33]/10 border border-[#D86A33]/30 text-[#5F2142] dark:text-[#FFC99C] text-xs font-black"
                                >
                                    <span>✦ {phrase}</span>
                                    {config.marqueeItems.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveMarqueeItem(idx)}
                                            className="text-red-500 hover:text-red-700 cursor-pointer"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 max-w-lg">
                            <input
                                type="text"
                                value={newMarqueeInput}
                                onChange={(e) => setNewMarqueeInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddMarqueeItem();
                                    }
                                }}
                                placeholder="Ej. NUEVA COLECCIÓN PAPELERÍA"
                                className={inputClass}
                            />
                            <button
                                type="button"
                                onClick={handleAddMarqueeItem}
                                className="px-4 py-2 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black shrink-0 cursor-pointer"
                            >
                                + Agregar Frase
                            </button>
                        </div>
                    </div>

                    {/* BLOCK 5: COLECCIÓN BOHEME CARDS (DIRECT ACCESS TO SECTION COVERS & PRICES) */}
                    <div className={`p-5 sm:p-6 rounded-3xl ${bgCard} border ${borderDef} shadow-xs space-y-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-white/10">
                            <div className="flex items-center gap-2">
                                <Layers size={16} className="text-[#D86A33]" />
                                <div>
                                    <h2 className={`text-base sm:text-lg font-black ${textPrimary}`}>
                                        5. Tarjetas de &ldquo;Colección Boheme&rdquo; ({sections.length})
                                    </h2>
                                    <p className={`text-xs ${textMuted}`}>
                                        Edita la foto, nombre, subtítulo o precio de cada tarjeta de colección, o agrega nuevas secciones.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onOpenCreateSection}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-xs font-black cursor-pointer"
                            >
                                <Plus size={14} />
                                <span>Nueva Sección</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {sections.map((sec) => (
                                <div
                                    key={sec.id}
                                    className={`p-3.5 rounded-2xl ${bgSub} border ${borderDef} flex items-center justify-between gap-3`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img
                                            src={sec.image || '/cat_accesorios.png'}
                                            alt={sec.title}
                                            className="w-12 h-12 rounded-xl object-cover border border-[#FFC99C] shrink-0 bg-white"
                                        />
                                        <div className="min-w-0">
                                            <div className={`text-xs font-black truncate ${textPrimary}`}>
                                                {sec.icon} {sec.title}
                                            </div>
                                            <div className={`text-[11px] truncate ${textMuted}`}>
                                                {sec.subtitle || 'Sin subtítulo'}
                                            </div>
                                            <div className="text-[11px] font-black text-[#D86A33]">
                                                {sec.priceNote || 'Explorar'}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => onOpenEditSection(sec.id)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#5F2142] hover:bg-[#43142e] text-white text-[11px] font-black shrink-0 cursor-pointer"
                                    >
                                        <Edit2 size={11} />
                                        <span>Editar</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sticky bottom save button */}
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#D86A33] hover:bg-[#c25925] disabled:opacity-50 text-white text-sm font-black shadow-lg shadow-[#D86A33]/25 cursor-pointer"
                        >
                            {saving ? (
                                <>
                                    <RefreshCw size={16} className="animate-spin" />
                                    <span>Guardando...</span>
                                </>
                            ) : (
                                <>
                                    <Check size={16} />
                                    <span>Guardar Cambios de Página de Inicio</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
