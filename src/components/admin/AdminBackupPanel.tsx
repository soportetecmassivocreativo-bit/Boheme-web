'use client';

import { useState, useEffect, useRef } from 'react';
import {
    ShieldCheck,
    Download,
    Upload,
    RotateCcw,
    Database,
    History,
    CheckCircle2,
    AlertTriangle,
    RefreshCw,
} from 'lucide-react';

interface ArchivedProductEntry {
    archive_id: number;
    product_id: string;
    product_name: string;
    categoria_slug: string;
    action: string;
    archived_at: string;
}

interface BackupSummary {
    storageMode: string;
    totalProducts: number;
    byCategory: Record<string, number>;
    recentArchive: ArchivedProductEntry[];
    backupMeta: {
        lastBackupAt?: string;
        lastBackupBy?: string;
        lastProductCount?: number;
    } | null;
    counts: {
        sections: number;
        ordersProd: number;
        ordersDev: number;
    };
}

interface AdminBackupPanelProps {
    darkMode?: boolean;
    onDataRestored?: () => void;
    showToast?: (msg: string) => void;
}

export default function AdminBackupPanel({
    darkMode = false,
    onDataRestored,
    showToast,
}: AdminBackupPanelProps) {
    const [summary, setSummary] = useState<BackupSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState('');
    const [restoring, setRestoring] = useState(false);
    const [restoreProgress, setRestoreProgress] = useState('');
    const [restoringArchiveId, setRestoringArchiveId] = useState<number | null>(null);
    const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const cardCls = darkMode
        ? 'bg-[#1a1319] border-white/10 text-gray-100'
        : 'bg-white border-[#FFC99C]/50 text-gray-800';

    const fetchSummary = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/backup?mode=summary', { cache: 'no-store' });
            const data = await res.json();
            if (res.ok && data.success) {
                setSummary(data);
            }
        } catch {
            // Ignore transient UI error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSummary();
    }, []);

    const handleFullDownload = async () => {
        if (downloading) return;
        setDownloading(true);
        setStatusMessage(null);
        setDownloadProgress('Obteniendo configuración, secciones y pedidos...');

        try {
            const metaRes = await fetch('/api/admin/backup?mode=meta', { cache: 'no-store' });
            const metaData = await metaRes.json();
            if (!metaRes.ok || !metaData.success) {
                throw new Error(metaData.error || 'No se pudo iniciar el respaldo.');
            }

            const total = Number(metaData.totalProducts) || 0;
            const allProducts: any[] = [];
            const batchSize = 4;

            for (let offset = 0; offset < total; offset += batchSize) {
                setDownloadProgress(`Descargando productos y fotos (${Math.min(offset + batchSize, total)} / ${total})...`);
                const batchRes = await fetch(
                    `/api/admin/backup?mode=product-batch&offset=${offset}&limit=${batchSize}`,
                    { cache: 'no-store' }
                );
                const batchData = await batchRes.json();
                if (!batchRes.ok || !batchData.success) {
                    throw new Error(batchData.error || `Error descargando lote en posición ${offset}`);
                }
                if (Array.isArray(batchData.products)) {
                    allProducts.push(...batchData.products);
                }
                if (!batchData.hasMore) break;
            }

            setDownloadProgress('Generando archivo de respaldo completo...');
            const fullBackup = {
                version: 2,
                brand: 'BOHEME',
                exportedAt: metaData.exportedAt || new Date().toISOString(),
                exportedBy: metaData.exportedBy || 'admin',
                totalProducts: allProducts.length,
                categories: metaData.categories,
                siteSettings: metaData.siteSettings,
                homeConfig: metaData.homeConfig,
                clients: metaData.clients,
                ordersProd: metaData.ordersProd || [],
                ordersDev: metaData.ordersDev || [],
                products: allProducts,
            };

            const blob = new Blob([JSON.stringify(fullBackup)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const now = new Date();
            const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
            const a = document.createElement('a');
            a.href = url;
            a.download = `boheme-respaldo-completo-${stamp}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);

            const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
            const msg = `Respaldo completo descargado: ${allProducts.length} productos con todas sus fotos (${sizeMb} MB).`;
            setStatusMessage({ type: 'ok', text: msg });
            showToast?.(`✓ ${msg}`);
            fetchSummary();
        } catch (err: any) {
            setStatusMessage({ type: 'err', text: err?.message || 'Error generando respaldo.' });
        } finally {
            setDownloading(false);
            setDownloadProgress('');
        }
    };

    const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = '';

        setRestoring(true);
        setStatusMessage(null);
        setRestoreProgress('Leyendo archivo de respaldo...');

        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const products = Array.isArray(parsed?.products) ? parsed.products : [];
            if (products.length === 0) {
                throw new Error('El archivo seleccionado no contiene productos válidos.');
            }

            const ok = window.confirm(
                `¿Restaurar ${products.length} productos desde "${file.name}"?\n\nCada producto se restaurará de forma segura por ID sin borrar el historial de versiones.`
            );
            if (!ok) {
                setRestoring(false);
                setRestoreProgress('');
                return;
            }

            // Restore metadata first if present
            if (parsed.categories || parsed.homeConfig || parsed.clients) {
                setRestoreProgress('Restaurando secciones y configuración de inicio...');
                await fetch('/api/admin/backup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'restore-meta',
                        categories: parsed.categories,
                        homeConfig: parsed.homeConfig,
                        clients: parsed.clients,
                    }),
                });
            }

            // Restore products in small safe batches of 2 (handles large photos without hitting 4.5MB limit)
            const batchSize = 2;
            let restoredTotal = 0;
            for (let i = 0; i < products.length; i += batchSize) {
                const slice = products.slice(i, i + batchSize);
                setRestoreProgress(`Restaurando productos (${Math.min(i + slice.length, products.length)} / ${products.length})...`);
                const res = await fetch('/api/admin/backup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'restore-products-batch',
                        products: slice,
                    }),
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                    throw new Error(data.error || `Error restaurando lote en posición ${i}`);
                }
                restoredTotal += Number(data.restoredCount) || 0;
            }

            const msg = `Restauración completada: ${restoredTotal} productos restaurados con éxito.`;
            setStatusMessage({ type: 'ok', text: msg });
            showToast?.(`✓ ${msg}`);
            onDataRestored?.();
            fetchSummary();
        } catch (err: any) {
            setStatusMessage({ type: 'err', text: err?.message || 'Error al restaurar respaldo.' });
        } finally {
            setRestoring(false);
            setRestoreProgress('');
        }
    };

    const handleRestoreArchiveEntry = async (entry: ArchivedProductEntry) => {
        const ok = window.confirm(
            `¿Restaurar "${entry.product_name}" a su versión guardada el ${entry.archived_at}?`
        );
        if (!ok) return;

        setRestoringArchiveId(entry.archive_id);
        setStatusMessage(null);
        try {
            const res = await fetch('/api/admin/backup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'restore-archive', archiveId: entry.archive_id }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || 'No se pudo restaurar la versión.');
            }
            const msg = `Producto "${entry.product_name}" restaurado con éxito.`;
            setStatusMessage({ type: 'ok', text: msg });
            showToast?.(`✓ ${msg}`);
            onDataRestored?.();
            fetchSummary();
        } catch (err: any) {
            setStatusMessage({ type: 'err', text: err?.message || 'Error restaurando versión.' });
        } finally {
            setRestoringArchiveId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Protection Status Banner */}
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#5F2142] to-[#7c2c56] text-white shadow-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                            <ShieldCheck size={24} className="text-[#FFC99C]" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-base sm:text-lg font-black tracking-tight">
                                    Protección Reforzada y Respaldos Activos
                                </h3>
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-black uppercase">
                                    Blindaje Activo
                                </span>
                            </div>
                            <p className="text-xs text-white/80 font-medium mt-0.5">
                                Cada producto se guarda de forma independiente en Turso (`CatalogProducts`) con historial automático antes de cada edición o eliminación.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={fetchSummary}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-black transition-all cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Actualizar</span>
                    </button>
                </div>

                {summary && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                        <div className="rounded-2xl bg-white/10 px-3.5 py-2.5">
                            <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Total Productos</p>
                            <p className="text-xl font-black text-[#FFC99C]">{summary.totalProducts}</p>
                        </div>
                        <div className="rounded-2xl bg-white/10 px-3.5 py-2.5">
                            <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Secciones</p>
                            <p className="text-xl font-black text-white">{summary.counts.sections}</p>
                        </div>
                        <div className="rounded-2xl bg-white/10 px-3.5 py-2.5">
                            <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Versiones en Historial</p>
                            <p className="text-xl font-black text-emerald-300">{summary.recentArchive.length}</p>
                        </div>
                        <div className="rounded-2xl bg-white/10 px-3.5 py-2.5">
                            <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Último Respaldo</p>
                            <p className="text-xs font-black text-white mt-1">
                                {summary.backupMeta?.lastBackupAt
                                    ? new Date(summary.backupMeta.lastBackupAt).toLocaleString('es-VE')
                                    : 'Listo para descargar'}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {statusMessage && (
                <div
                    className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-bold ${
                        statusMessage.type === 'ok'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200'
                    }`}
                >
                    {statusMessage.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                    <span>{statusMessage.text}</span>
                </div>
            )}

            {/* Download & Restore Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Download Backup */}
                <div className={`p-6 rounded-3xl border shadow-xs space-y-4 ${cardCls}`}>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#D86A33]/15 text-[#D86A33] flex items-center justify-center shrink-0">
                            <Download size={20} />
                        </div>
                        <div>
                            <h4 className="text-base font-black text-[#5F2142] dark:text-[#FFC99C]">
                                Descargar Respaldo Completo
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                                Exporta un archivo <code>.json</code> con <strong>todos tus productos y todas sus fotos</strong>, secciones, subcategorías, clientes, página de inicio, configuración y pedidos para guardarlo en tu computadora o Google Drive.
                            </p>
                        </div>
                    </div>

                    {summary && Object.keys(summary.byCategory).length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {Object.entries(summary.byCategory).map(([slug, cnt]) => (
                                <span
                                    key={slug}
                                    className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF9F5] dark:bg-white/5 border border-[#FFC99C]/50 dark:border-white/10 text-[#5F2142] dark:text-[#FFC99C]"
                                >
                                    {slug}: <strong>{cnt}</strong>
                                </span>
                            ))}
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleFullDownload}
                        disabled={downloading || restoring}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#D86A33] hover:bg-[#5F2142] disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                        <Download size={16} className={downloading ? 'animate-bounce' : ''} />
                        <span>{downloading ? downloadProgress || 'Descargando...' : 'Descargar Respaldo Completo (.json)'}</span>
                    </button>
                </div>

                {/* Restore Backup */}
                <div className={`p-6 rounded-3xl border shadow-xs space-y-4 ${cardCls}`}>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#5F2142]/15 text-[#5F2142] dark:text-[#FFC99C] flex items-center justify-center shrink-0">
                            <Upload size={20} />
                        </div>
                        <div>
                            <h4 className="text-base font-black text-[#5F2142] dark:text-[#FFC99C]">
                                Restaurar desde Archivo de Respaldo
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                                Sube un archivo <code>boheme-respaldo-completo-*.json</code> descargado previamente para restaurar productos, fotos y secciones de forma segura por lotes.
                            </p>
                        </div>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleFileSelected}
                        className="hidden"
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={restoring || downloading}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#5F2142] hover:bg-[#D86A33] disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                        <Database size={16} className={restoring ? 'animate-spin' : ''} />
                        <span>{restoring ? restoreProgress || 'Restaurando...' : 'Seleccionar Respaldo (.json) y Restaurar'}</span>
                    </button>
                </div>
            </div>

            {/* Automatic Version Archive / Trash Recovery */}
            <div className={`p-6 rounded-3xl border shadow-xs space-y-4 ${cardCls}`}>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-white/10">
                    <div className="flex items-center gap-2.5">
                        <History size={18} className="text-[#D86A33]" />
                        <div>
                            <h4 className="text-base font-black text-[#5F2142] dark:text-[#FFC99C]">
                                Historial Automático de Cambios y Eliminados
                            </h4>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                Antes de editar o eliminar cualquier producto, el sistema guarda automáticamente una copia exacta aquí para recuperarlo con 1 clic.
                            </p>
                        </div>
                    </div>
                </div>

                {!summary || summary.recentArchive.length === 0 ? (
                    <div className="text-center py-8 text-xs text-gray-500 dark:text-gray-400">
                        Aún no hay ediciones o eliminaciones registradas en el historial automático. Cada cambio futuro quedará respaldado aquí al instante.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100 dark:divide-white/10 max-h-80 overflow-y-auto pr-1">
                        {summary.recentArchive.map((entry) => (
                            <div
                                key={entry.archive_id}
                                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                                entry.action === 'before_delete'
                                                    ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                            }`}
                                        >
                                            {entry.action === 'before_delete' ? 'Eliminado' : 'Antes de editar'}
                                        </span>
                                        <span className="font-black text-xs text-[#5F2142] dark:text-white truncate">
                                            {entry.product_name}
                                        </span>
                                        <span className="text-[10px] font-bold text-gray-400">
                                            ({entry.categoria_slug})
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-0.5">
                                        ID: {entry.product_id} • Guardado: {entry.archived_at} UTC
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={restoringArchiveId === entry.archive_id}
                                    onClick={() => handleRestoreArchiveEntry(entry)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF9F5] dark:bg-white/10 hover:bg-[#D86A33] hover:text-white border border-[#FFC99C] dark:border-white/10 text-[#5F2142] dark:text-[#FFC99C] text-[11px] font-black transition-all shrink-0 cursor-pointer"
                                >
                                    <RotateCcw size={12} className={restoringArchiveId === entry.archive_id ? 'animate-spin' : ''} />
                                    <span>{restoringArchiveId === entry.archive_id ? 'Restaurando...' : 'Restaurar'}</span>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
