import clsx from 'clsx';
import { toPng, toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { motion, AnimatePresence } from "motion/react";
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

import Img, { type ImgStatus } from '@/components/UI/Img';
import { Slide } from '@/components/UI/Slide';
import { useMember } from '@/hooks/members/useMembers';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/useToast';
import { formatDisplayDate } from '@/utils';

import type { Member, Template } from '@/types';

type FlyerContentProps = {
    template: Template
    members?: Member[]
    monthName: string
    groupName: string | undefined
    year: number
    imgStatus?: ImgStatus
    setImgStatus?: React.Dispatch<React.SetStateAction<ImgStatus>>
}

const FlyerContent = ({
    template, members, monthName, year, groupName, imgStatus, setImgStatus
}: FlyerContentProps) => {
    const [internalImgStatus, setInternalImgStatus] = useState<ImgStatus>("loading");

    return (
        <div
            className={`relative bg-white shadow-2xl overflow-hidden text-black shrink-0 origin-center`}
            style={{
                width: `${template.width}px`,
                height: `${template.height}px`,
            }}
        >
            <Img
                src={template.backgroundUrl}
                alt="Background"
                aspectRatio={String((template.width ?? 1) / (template.height ?? 1))}
                imgClassName="object-cover"
                statusP={imgStatus ?? internalImgStatus}
                onStatusChange={setImgStatus ?? setInternalImgStatus}
            />

            {(imgStatus ?? internalImgStatus) === 'loaded' && template.elements.map((el) => {
                let content: React.ReactNode = el.label;

                if (el.key === 'groupName') content = groupName ?? '';
                if (el.key === 'month') content = monthName.charAt(0).toUpperCase() + monthName.slice(1);
                if (el.key === 'year') content = year;
                if (el.key === 'anniversaryList') {
                    content = (
                        <ul className="w-full">
                            {members?.map((m) => {
                                const date = new Date(m.sobrietyDate.replace('-', '/'));
                                let dateStr = '';
                                if (m.sobrietyDate.split('-')[0] !== '0000') {
                                    dateStr = date.toLocaleDateString();
                                } else {
                                    dateStr = date.toLocaleDateString('es-ES', { month: '2-digit', day: 'numeric' });
                                }
                                return (
                                    <li key={m.id} style={{ justifyContent: el.align }} className="flex items-baseline w-full mb-2 pb-1 gap-3">
                                        <span className="font-bold truncate">{m.name}</span>
                                        <span className="font-bold">{dateStr}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    );
                }

                return (
                    <div
                        key={el.id}
                        className="absolute flex items-center"
                        style={{
                            top: `${el.y}px`,
                            left: `${el.x}px`,
                            transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                            width: el.width ? `${el.width}px` : 'auto',
                            height: el.height ? `${el.height}px` : 'auto',
                            fontSize: `${el.fontSize}px`,
                            color: el.color,
                            justifyContent: el.align,
                            fontWeight: el.fontWeight,
                            fontFamily: el.fontFamily || "'Inter', sans-serif",
                            whiteSpace: el.type === 'list' ? 'normal' : 'nowrap',
                            overflow: 'hidden',
                            wordBreak: 'break-word'
                        }}
                    >
                        {content}
                    </div>
                );
            })}
        </div>
    );
};

const Flyers: React.FC = () => {
    const [imgStatus, setImgStatus] = useState<ImgStatus>("loading");
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
    const [monthOffset, setMonthOffset] = useState(0);
    const [monthOffsetDirection, setMonthOffsetDirection] = useState<-1 | 1>(1);
    const [excludedMemberIds, setExcludedMemberIds] = useState<number[]>([]);
    const [currentPage, setCurrentPage] = useState(0);

    const { members } = useMember()
    const { templates: flyerTemplates } = useTemplate({ type: 'flyer' })
    const [groupName] = useSetting('groupName')
    const toast = useToast()

    const isImgLoaded = imgStatus === 'loaded'

    useEffect(() => {
        if (imgStatus === 'error') {
            const toastId = toast.error('Error al obtener imagen, intenta nuevamente', 10000)

            return () => toast.dismiss(toastId)
        }
    }, [imgStatus, toast])

    // UI State
    const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');

    // Pan & Zoom State
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const previewContainerRef = useRef<HTMLDivElement>(null);

    // Download State
    const hiddenPrintContainerRef = useRef<HTMLDivElement>(null);
    const [downloadFormat, setDownloadFormat] = useState<'png' | 'jpg' | 'pdf'>('png');
    const [isDownloading, setIsDownloading] = useState(false);

    // Moved declaration here to be available for useEffect
    const selectedTemplate = flyerTemplates.find(t => t.id?.toString() === selectedTemplateId);
    const canvasWidth = selectedTemplate?.width || 500;
    const canvasHeight = selectedTemplate?.height || 700;

    useEffect(() => {
        if (flyerTemplates.length > 0) {
            setSelectedTemplateId(flyerTemplates[0].id?.toString() || '');
        }
    }, [flyerTemplates]);

    const fitToScreen = useCallback(() => {
        if (!previewContainerRef.current) return;
        const container = previewContainerRef.current;
        const padding = 40;
        const availW = container.clientWidth - padding;
        const availH = container.clientHeight - padding;

        const scaleX = availW / canvasWidth;
        const scaleY = availH / canvasHeight;

        const fitScale = Math.min(scaleX, scaleY, 1);
        setZoom(fitScale);
        setPan({ x: 0, y: 0 });
    }, [canvasHeight, canvasWidth]);

    // Auto-Fit Logic
    useEffect(() => {
        if (selectedTemplate && previewContainerRef.current) {
            fitToScreen();
        }
    }, [selectedTemplate, activeTab, fitToScreen]);

    const currentDate = new Date()
    // Reset the day to 1 to avoid overflow
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + monthOffset);
    const targetMonth = currentDate.getMonth(); // 0-11
    const targetYear = currentDate.getFullYear();
    const monthName = currentDate.toLocaleDateString('es-ES', { month: 'long' });

    // Filter members having anniversary this month and sort by day
    const anniversaryMembers = members.filter(m => {
        if (m.sobrietyDate.startsWith('0000')) {
            const parts = m.sobrietyDate.split('-');
            return parseInt(parts[1]) === targetMonth + 1;
        }
        const d = new Date(m.sobrietyDate);
        return d.getMonth() === targetMonth;
    }).sort((a, b) => {
        const dayA = parseInt(a.sobrietyDate.split('-')[2]);
        const dayB = parseInt(b.sobrietyDate.split('-')[2]);
        return dayA - dayB;
    });

    const calculateTime = (dateStr: string) => {
        if (dateStr.startsWith('0000')) return '';
        const start = new Date(dateStr);
        const diff = targetYear - start.getFullYear();
        return diff > 0 ? `${diff} Años` : 'Reciente';
    };

    const toggleExclusion = (id: number) => {
        setExcludedMemberIds(prev =>
            prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
        );
    };

    const visibleMembers = anniversaryMembers.filter(m => m.id !== undefined && !excludedMemberIds.includes(m.id));

    const pages = useMemo(() => {
        const anniversaryListElement = selectedTemplate?.elements.find(e => e.key === 'anniversaryList');

        let itemsPerPage = 10; // Fallback
        if (anniversaryListElement && anniversaryListElement.height && anniversaryListElement.fontSize) {
            const rowHeight = (anniversaryListElement.fontSize) * 1.5 + 12; // 1.5 lineHeight + gap/padding
            const listHeight = anniversaryListElement.height;
            itemsPerPage = Math.floor(listHeight / rowHeight);
        }

        itemsPerPage = Math.max(1, itemsPerPage);

        const chunks = [];
        for (let i = 0; i < visibleMembers.length; i += itemsPerPage) {
            chunks.push(visibleMembers.slice(i, i + itemsPerPage));
        }

        return chunks.length > 0 ? chunks : [[]];

    }, [selectedTemplate, visibleMembers]);


    const anniversaryList = selectedTemplate?.elements.find(e => e.key === 'anniversaryList')

    useEffect(() => {
        if (anniversaryList && visibleMembers.length) {

            const rowHeight = (anniversaryList.fontSize ?? 32) * 1.5 + 12
            const listHeight = anniversaryList.height ?? 1
            const limit = Math.floor(listHeight / rowHeight)

            if (limit < visibleMembers.length) {
                const id = toast.warning(`el numero actual de miembros ${visibleMembers.length} supera al limite del flayer ${limit}, algunos miembros no seran incluidos`, 1000000000)

                return () => toast.dismiss(id)
            }
        }
    }, [anniversaryList, toast, visibleMembers.length])

    useEffect(() => {
        setCurrentPage(0);
    }, [selectedTemplateId, monthOffset, excludedMemberIds.length]);

    const handleNextPage = () => setCurrentPage(p => Math.min(pages.length - 1, p + 1));
    const handlePrevPage = () => setCurrentPage(p => Math.max(0, p - 1));

    // --- Pan & Zoom Logic ---
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsPanning(true);
        dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isPanning) return;
        setPan({
            x: e.clientX - dragStart.current.x,
            y: e.clientY - dragStart.current.y
        });
    };

    const handleMouseUp = () => {
        setIsPanning(false);
    };

    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey) {
            e.preventDefault();
            const delta = -e.deltaY * 0.001;
            setZoom(z => Math.max(0.1, Math.min(3, z + delta)));
        }
    };

    const zoomIn = () => setZoom(z => Math.min(3, z + 0.1));
    const zoomOut = () => setZoom(z => Math.max(0.1, z - 0.1));

    const handleDownload = async () => {
        if (!hiddenPrintContainerRef.current || !selectedTemplate) return;

        setIsDownloading(true);

        // Wait render hidden nodes
        await new Promise(resolve => setTimeout(resolve, 100));

        try {
            const imageOptions = { canvasWidth, canvasHeight, pixelRatio: 2 };
            const fileNameBase = `Volante_${monthName}_${targetYear}`;

            if (downloadFormat === 'pdf') {
                const pdf = new jsPDF({
                    orientation: canvasWidth > canvasHeight ? 'l' : 'p',
                    unit: 'px',
                    format: [canvasWidth, canvasHeight]
                });

                for (let i = 0; i < pages.length; i++) {
                    const pageNode = document.getElementById(`print-page-${i}`);
                    if (pageNode) {
                        const pngUrl = await toPng(pageNode as HTMLElement, imageOptions);
                        if (i > 0) pdf.addPage([canvasWidth, canvasHeight]);
                        pdf.addImage(pngUrl, 'PNG', 0, 0, canvasWidth, canvasHeight);
                    }
                }
                pdf.save(`${fileNameBase}.pdf`);
            } else {
                for (let i = 0; i < pages.length; i++) {
                    const pageNode = document.getElementById(`print-page-${i}`);
                    if (pageNode) {
                        const urlPromise = downloadFormat === 'png'
                            ? toPng(pageNode as HTMLElement, imageOptions)
                            : toJpeg(pageNode as HTMLElement, imageOptions);

                        const dataUrl = await urlPromise;
                        const link = document.createElement('a');

                        const suffix = pages.length > 1 ? `_Pagina${i + 1}` : '';
                        link.download = `${fileNameBase}${suffix}.${downloadFormat}`;
                        link.href = dataUrl;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);

                        // Pause to avoid multiple downloads block of navigator
                        await new Promise(r => setTimeout(r, 250));
                    }
                }
            }

        } catch (error) {
            console.error('Download failed', error);
        } finally {
            setIsDownloading(false);
        }
    };

    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedTemplateId(e.target.value)
    }

    const handleMonthOffsetUp = () => {
        setMonthOffset(prev => prev - 1)
        setMonthOffsetDirection(-1)
    }

    const handleMonthOffsetDown = () => {
        setMonthOffset(prev => prev + 1)
        setMonthOffsetDirection(1)
    }

    const monthNameVariants = {
        enter: (direction: number) => ({
            scale: 0.97,
            x: direction > 0 ? 12 : -12,
            opacity: 0,
        }),
        center: {
            x: 0,
            opacity: 1,
            scale: 1,
        },
        exit: (direction: number) => ({
            x: direction > 0 ? -12 : 12,
            opacity: 0,
            scale: 0.97,
        }),
    };

    return (
        <div className="flex flex-col lg:flex-row h-full overflow-hidden relative bg-white dark:bg-black">
            {/* Hidden container for download images */}
            {selectedTemplate && (
                <div
                    ref={hiddenPrintContainerRef}
                    style={{ position: 'fixed', top: '-10000px', left: '-10000px', opacity: 0, pointerEvents: 'none', zIndex: -1 }}
                >
                    {pages.map((pageMembers, index) => (
                        <div key={index} id={`print-page-${index}`}>
                            <FlyerContent
                                template={selectedTemplate}
                                members={pageMembers}
                                monthName={monthName}
                                year={targetYear}
                                groupName={groupName}
                            />
                        </div>
                    ))}
                </div>
            )}
            {/* Mobile Tabs */}
            <div className="lg:hidden flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-dark shrink-0 z-20">
                <button
                    onClick={() => setActiveTab('editor')}
                    className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'editor' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400'}`}
                >
                    Configuración
                </button>
                <button
                    onClick={() => setActiveTab('preview')}
                    className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'preview' ? 'border-primary text-primary' : 'border-transparent text-slate-500 dark:text-slate-400'}`}
                >
                    Vista Previa
                </button>
            </div>

            {/* Sidebar / Editor */}
            <div className={clsx(
                activeTab === 'editor' ? 'flex' : 'hidden',
                'lg:flex w-full lg:w-100 flex-col border-r border-slate-200 dark:border-slate-800',
                'bg-surface-light dark:bg-surface-dark z-10 overflow-y-auto h-full'
            )}>
                <div className="p-6 pb-2">
                    <h1 className="text-slate-900 dark:text-white text-2xl font-black mb-2">Generador de Volantes</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Prepara los avisos mensuales para tu grupo.</p>
                </div>

                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 space-y-4">
                    <div className="flex flex-col w-full">
                        <p className="text-slate-900 dark:text-slate-200 text-sm font-medium pb-2">Mes del Volante</p>
                        <div className="flex items-center gap-2">
                            <button onClick={handleMonthOffsetUp} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined text-sm">chevron_left</span>
                            </button>
                            <AnimatePresence mode="wait" >
                                <motion.div
                                    className="flex-1 text-center font-bold text-primary capitalize bg-slate-50 dark:bg-slate-800 py-2 rounded"
                                    key={`${monthName} ${targetYear}`}
                                    variants={monthNameVariants}
                                    custom={monthOffsetDirection}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{
                                        duration: 0.25,
                                        ease: "easeOut",
                                    }}
                                >
                                    {`${monthName} ${targetYear}`}
                                </motion.div>
                            </AnimatePresence>
                            <button onClick={handleMonthOffsetDown} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined text-sm">chevron_right</span>
                            </button>
                        </div>
                    </div>

                    <label className="flex flex-col w-full">
                        <p className="text-slate-900 dark:text-slate-200 text-sm font-medium pb-2">Diseño</p>
                        <select
                            value={selectedTemplateId}
                            onChange={handleTemplateChange}
                            className={clsx(
                                'w-full rounded-lg border-slate-300 dark:border-slate-600 bg-slate-50',
                                'dark:bg-slate-800 text-slate-900 dark:text-white h-10 px-3 text-sm'
                            )}
                        >
                            {flyerTemplates.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="flex-1 px-6 py-4 overflow-y-auto">
                    <h3 className="text-slate-900 dark:text-white text-sm font-bold mb-3 uppercase tracking-wider flex justify-between items-center">
                        <span>Celebrantes (<Slide className='inline-block' as='span' mode='wait' delay={0.25} key={`list-${anniversaryMembers.length}`}>{anniversaryMembers.length}</Slide>)</span>
                        {pages.length > 1 && (
                            <span className="text-xs normal-case bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
                                {pages.length} páginas
                            </span>
                        )}
                    </h3>

                    <div className="space-y-2">
                        <AnimatePresence initial={false} mode='wait'>
                            {anniversaryMembers.length === 0 ? (
                                <motion.p
                                    key="empty"
                                    className="text-slate-400 text-sm italic text-center py-4"
                                    variants={monthNameVariants}
                                    custom={monthOffsetDirection}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{
                                        duration: 0.25,
                                        ease: "easeOut",
                                    }}
                                >
                                    No hay aniversarios este mes.
                                </motion.p>
                            ) : (
                                <motion.div
                                    key={`list-${monthOffset}`}
                                    variants={monthNameVariants}
                                    custom={monthOffsetDirection}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{
                                        duration: 0.25,
                                        ease: "easeOut",
                                    }}
                                >
                                    <AnimatePresence initial>
                                        {anniversaryMembers.map((m, idx) => {
                                            const isExcluded = m.id !== undefined && excludedMemberIds.includes(m.id);
                                            return (
                                                <motion.div
                                                    className={clsx(
                                                        'flex justify-between items-center p-3 border rounded-lg shadow-sm transition-all',
                                                        isExcluded
                                                            ? 'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-800 opacity-75'
                                                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                                    )}
                                                    key={m.id}
                                                    layout
                                                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                                    transition={{ duration: 0.2, ease: "easeOut", delay: idx * 0.07 + 0.2 }}
                                                >
                                                    <div className={isExcluded ? 'opacity-50' : ''}>
                                                        <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{m.name}</p>
                                                        <p className="text-xs text-slate-500">{formatDisplayDate(m.sobrietyDate)}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`text-xs font-bold px-2 py-1 rounded ${isExcluded ? 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400' : 'bg-primary/10 text-primary'}`}>
                                                            {calculateTime(m.sobrietyDate) || 'Aniv.'}
                                                        </span>
                                                        <button
                                                            onClick={() => m.id && toggleExclusion(m.id)}
                                                            className={`p-1.5 rounded-md transition-colors ${isExcluded ? 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300' : 'text-slate-400 hover:text-primary hover:bg-primary/5'}`}
                                                            title={isExcluded ? "Incluir en volante" : "Excluir de volante"}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">{isExcluded ? 'visibility_off' : 'visibility'}</span>
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-slate-800/50">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Descargar Como</label>
                        <div className="flex gap-2 mb-3">
                            <button
                                onClick={() => setDownloadFormat('png')}
                                disabled={isDownloading}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-md border ${downloadFormat === 'png' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                            >PNG</button>
                            <button
                                onClick={() => setDownloadFormat('jpg')}
                                disabled={isDownloading}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-md border ${downloadFormat === 'jpg' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                            >JPG</button>
                            <button
                                onClick={() => setDownloadFormat('pdf')}
                                disabled={isDownloading}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-md border ${downloadFormat === 'pdf' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                            >PDF</button>
                        </div>
                        <button
                            onClick={handleDownload}
                            disabled={isDownloading || !selectedTemplate || !isImgLoaded}
                            className="flex items-center justify-center gap-2 w-full bg-primary hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all shadow-md"
                        >
                            {isDownloading ? (
                                <span className="material-symbols-outlined animate-spin text-xl">progress_activity</span>
                            ) : (
                                <span className="material-symbols-outlined text-xl">download</span>
                            )}
                            {isDownloading ? 'Generando...' : 'Descargar'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Preview Area */}
            <div
                ref={previewContainerRef}
                className={clsx(
                    activeTab === 'preview' ? 'flex' : 'hidden',
                    'lg:flex flex-1 bg-slate-100 dark:bg-[#0f151c] flex-col relative overflow-hidden items-center justify-center',
                    'p-4 lg:p-8 h-full cursor-grab active:cursor-grabbing canvas-grid'
                )}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
            >
                {selectedTemplate ? (
                    <>
                        {/* Page navigation */}
                        {pages.length > 1 && (
                            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-white dark:bg-slate-800 px-4 py-2 rounded-full shadow-lg border border-slate-200 dark:border-slate-700">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handlePrevPage(); }}
                                    disabled={currentPage === 0}
                                    className="text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:text-primary transition-colors"
                                >
                                    <span className="material-symbols-outlined">arrow_back</span>
                                </button>
                                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                                    Página {currentPage + 1} de {pages.length}
                                </span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleNextPage(); }}
                                    disabled={currentPage === pages.length - 1}
                                    className="text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:text-primary transition-colors"
                                >
                                    <span className="material-symbols-outlined">arrow_forward</span>
                                </button>
                            </div>
                        )}

                        <div
                            style={{
                                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                                transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                                transformOrigin: 'center',
                                willChange: 'transform'
                            }}
                        >
                            <FlyerContent
                                template={selectedTemplate}
                                members={pages.at(currentPage)}
                                monthName={monthName}
                                year={targetYear}
                                groupName={groupName}
                                imgStatus={imgStatus}
                                setImgStatus={setImgStatus}
                            />
                        </div>

                        {/* Floating Toolbar */}
                        <div className="absolute bottom-6 right-6 flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1.5 rounded-full shadow-xl border border-slate-200 dark:border-slate-700 z-50">
                            <button onClick={zoomOut} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
                                <span className="material-symbols-outlined text-[18px]">remove</span>
                            </button>
                            <span className="text-xs font-bold w-10 text-center text-slate-700 dark:text-slate-300 select-none">{Math.round(zoom * 100)}%</span>
                            <button onClick={zoomIn} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
                                <span className="material-symbols-outlined text-[18px]">add</span>
                            </button>
                            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                            <button onClick={fitToScreen} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors" title="Ajustar a Pantalla">
                                <span className="material-symbols-outlined text-[18px]">center_focus_strong</span>
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-slate-500">Selecciona o crea un diseño de volante primero.</div>
                )}
            </div>
        </div>
    );
};

export default Flyers;