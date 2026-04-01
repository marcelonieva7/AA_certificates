import clsx from 'clsx';
import { toPng } from 'html-to-image';
import { motion, AnimatePresence } from "motion/react";
import React, { useState, useEffect, useRef, useMemo } from 'react';

import { EmptyStateNoData } from '@/components/ui/data-display';
import { Slide } from '@/components/UI/Slide';
import { SegmentedControl } from '@/components/ui/navigation';
import { useMember } from '@/hooks/members/useMembers';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/useToast';
import { formatShortDate } from '@/utils';
import { TemplateRenderer, PreviewCanvas, DownloadPanel } from '@/components/features/preview';

const Flyers: React.FC = () => {
    const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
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

    const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');

    const printRef = useRef<HTMLDivElement | null>(null);
    const hiddenPrintContainerRef = useRef<HTMLDivElement | null>(null);

    const [shouldAutoFit, setShouldAutoFit] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.innerWidth >= 1024;
        }
        return false;
    });

    const selectedTemplate = flyerTemplates.find(t => t.id?.toString() === selectedTemplateId);
    const canvasWidth = selectedTemplate?.width ?? 500;
    const canvasHeight = selectedTemplate?.height ?? 700;

    useEffect(() => {
        if (flyerTemplates.length > 0) {
            setSelectedTemplateId(flyerTemplates[0].id?.toString() || '');
        }
    }, [flyerTemplates]);

    const currentDate = new Date()
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + monthOffset);
    const targetMonth = currentDate.getMonth();
    const targetYear = currentDate.getFullYear();
    const monthName = currentDate.toLocaleDateString('es-ES', { month: 'long' });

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

        let itemsPerPage = 10;
        if (anniversaryListElement && anniversaryListElement.height && anniversaryListElement.fontSize) {
            const rowHeight = (anniversaryListElement.fontSize) * 1.5 + 12;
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
                const id = toast.warning(`el numero actual de miembros ${visibleMembers.length} supera al limite del flayer ${limit}, de generaran multiples imagenes`, 10000)

                return () => toast.dismiss(id)
            }
        }
    }, [anniversaryList, toast, visibleMembers.length])

    useEffect(() => {
        setCurrentPage(0);
    }, [selectedTemplateId, monthOffset, excludedMemberIds.length]);

    const handleNextPage = () => setCurrentPage(p => Math.min(pages.length - 1, p + 1));
    const handlePrevPage = () => setCurrentPage(p => Math.max(0, p - 1));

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

    const flyerData = {
        members: pages.at(currentPage)?.map(m => ({
            id: m.id ?? 0,
            name: m.name,
            sobrietyDate: m.sobrietyDate,
        })),
        monthName,
        year: targetYear,
        groupName: groupName ?? undefined,
    };

    const handleDownload = async () => {
        if (!selectedTemplate || !hiddenPrintContainerRef.current) return;

        const fileNameBase = `Volante_${monthName}_${targetYear}`;

        if (pages.length === 1) {
            const container = document.createElement('div');
            try {
                const clone = hiddenPrintContainerRef.current.cloneNode(true) as HTMLElement;
                container.style.position = 'fixed';
                container.style.top = '-50000px';
                container.style.left = '-50000px';
                container.appendChild(clone);
                document.body.appendChild(container);

                const imageOptions = { canvasWidth, canvasHeight, pixelRatio: 2 };

                const urlPromise = toPng(clone, imageOptions);
                const link = document.createElement('a');
                link.download = `${fileNameBase}.png`;
                link.href = await urlPromise;
                link.click();
            } catch (error) {
                console.error('Download failed', error);
            } finally {
                requestAnimationFrame(() => {
                    document.body.removeChild(container);
                });
            }
        } else {
            await new Promise(resolve => setTimeout(resolve, 100));

            try {
                const imageOptions = { canvasWidth, canvasHeight, pixelRatio: 2 };

                for (let i = 0; i < pages.length; i++) {
                    const pageNode = document.getElementById(`print-page-${i}`);
                    if (pageNode) {
                        const urlPromise = toPng(pageNode as HTMLElement, imageOptions);
                        const link = document.createElement('a');

                        const suffix = pages.length > 1 ? `_Pagina${i + 1}` : '';
                        link.download = `${fileNameBase}${suffix}.png`;
                        link.href = await urlPromise;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);

                        await new Promise(r => setTimeout(r, 250));
                    }
                }
            } catch (error) {
                console.error('Download failed', error);
            }
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-full overflow-hidden relative bg-white dark:bg-black">
            {/* Hidden container for multi-page download */}
            {selectedTemplate && (
                <div
                    ref={hiddenPrintContainerRef}
                    style={{ position: 'fixed', top: '-10000px', left: '-10000px', opacity: 0, pointerEvents: 'none', zIndex: -1 }}
                >
                    {pages.map((pageMembers, index) => (
                        <div key={index} id={`print-page-${index}`}>
                            <TemplateRenderer
                                template={selectedTemplate}
                                type="flyer"
                                flyerData={{
                                    members: pageMembers.map(m => ({
                                        id: m.id ?? 0,
                                        name: m.name,
                                        sobrietyDate: m.sobrietyDate,
                                    })),
                                    monthName,
                                    year: targetYear,
                                    groupName: groupName ?? undefined,
                                }}
                                imgStatus={imgStatus}
                                onImgStatusChange={setImgStatus}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Mobile Tabs */}
            <div className="lg:hidden flex px-4 pt-4 pb-2 bg-white dark:bg-surface-dark shrink-0 z-20">
                <SegmentedControl
                    options={[
                        { value: 'editor', label: 'Configuración' },
                        { value: 'preview', label: 'Vista Previa' },
                    ]}
                    value={activeTab}
                    onValueChange={(value) => {
                        setActiveTab(value as 'editor' | 'preview');
                        if (value === 'preview') {
                            setShouldAutoFit(true);
                        }
                    }}
                    className="w-full"
                    size="sm"
                />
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
                                <motion.div
                                    key="empty"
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
                                    <EmptyStateNoData description="No hay aniversarios este mes." />
                                </motion.div>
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
                                                        <p className="text-xs text-slate-500">{formatShortDate(m.sobrietyDate)}</p>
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
                    <DownloadPanel
                        printRef={printRef}
                        canvasWidth={canvasWidth}
                        canvasHeight={canvasHeight}
                        fileName={`Volante_${monthName}_${targetYear}`}
                        disabled={!selectedTemplate || !isImgLoaded || visibleMembers.length === 0}
                        onDownload={handleDownload}
                    />
                </div>
            </div>

            {/* Preview Area */}
            <div className={clsx(
                activeTab === 'preview' ? 'flex' : 'hidden',
                'lg:flex flex-1'
            )}>
                {selectedTemplate ? (
                    <PreviewCanvas
                        template={selectedTemplate}
                        type="flyer"
                        flyerData={flyerData}
                        imgStatus={imgStatus}
                        onImgStatusChange={setImgStatus}
                        showZoomControls
                        autoFitOnMount={shouldAutoFit}
                    />
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500">
                        Selecciona o crea un diseño de volante primero.
                    </div>
                )}
            </div>

            {/* Page navigation overlay for multi-page flyers */}
            {pages.length > 1 && activeTab === 'preview' && (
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
        </div>
    );
};

export default Flyers;