import clsx from 'clsx';
import { toPng, toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { DownloadFormat } from '@/components/features/preview';
import React, { useState, useEffect, useRef, useMemo } from 'react';

import { AnniversaryList, MonthPicker } from '@/components/features/members';
import { TemplateSelector } from '@/components/features/flyers';
import { SegmentedControl } from '@/components/ui/navigation';
import { TemplateRenderer, PreviewCanvas, DownloadPanel } from '@/components/features/preview';
import { useMember } from '@/hooks/members/useMembers';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/useToast';

const Flyers: React.FC = () => {
    const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
    const [monthOffset, setMonthOffset] = useState(0);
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
    const effectiveTemplateId = selectedTemplateId || (flyerTemplates[0]?.id?.toString() ?? '');
    const effectiveTemplate = selectedTemplate ?? flyerTemplates.find(t => t.id?.toString() === effectiveTemplateId);
    const canvasWidth = effectiveTemplate?.width ?? 500;
    const canvasHeight = effectiveTemplate?.height ?? 700;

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
        const [, monthStr] = m.sobrietyDate.split('-');
        const month = parseInt(monthStr) - 1;
        return month === targetMonth;
    }).sort((a, b) => {
        const dayA = parseInt(a.sobrietyDate.split('-')[2]);
        const dayB = parseInt(b.sobrietyDate.split('-')[2]);
        return dayA - dayB;
    });

    const visibleMembers = anniversaryMembers.filter(m => m.id !== undefined && !excludedMemberIds.includes(m.id));

    const pages = useMemo(() => {
        const anniversaryListElement = effectiveTemplate?.elements.find(e => e.key === 'anniversaryList');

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

    }, [effectiveTemplate, visibleMembers]);

    const anniversaryList = effectiveTemplate?.elements.find(e => e.key === 'anniversaryList')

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

    const handleNextPage = () => setCurrentPage(p => Math.min(pages.length - 1, p + 1));
    const handlePrevPage = () => setCurrentPage(p => Math.max(0, p - 1));

    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedTemplateId(e.target.value);
        setCurrentPage(0);
    }

    const handleMonthOffsetChange = (offset: number) => {
        setMonthOffset(prev => prev + offset);
        setCurrentPage(0);
    };

    const toggleExclusion = (id: number) => {
        setExcludedMemberIds(prev =>
            prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
        );
        setCurrentPage(0);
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

    const handleDownload = async (format: DownloadFormat) => {
        if (!effectiveTemplate || !hiddenPrintContainerRef.current) return;

        const fileNameBase = `Volante_${monthName}_${targetYear}`;

        try {
            const imageOptions = { canvasWidth, canvasHeight, pixelRatio: 2 };

            for (let i = 0; i < pages.length; i++) {
                const pageNode = document.getElementById(`print-page-${i}`);
                if (pageNode) {
                    const suffix = pages.length > 1 ? `_Pagina${i + 1}` : '';

                    if (format === 'pdf') {
                        const pngUrl = await toPng(pageNode as HTMLElement, imageOptions);
                        const pdf = new jsPDF({
                            orientation: canvasWidth > canvasHeight ? 'l' : 'p',
                            unit: 'px',
                            format: [canvasWidth, canvasHeight],
                        });
                        pdf.addImage(pngUrl, 'PNG', 0, 0, canvasWidth, canvasHeight);
                        pdf.save(`${fileNameBase}${suffix}.pdf`);
                    } else {
                        const convertFn = format === 'png' ? toPng : toJpeg;
                        const url = await convertFn(pageNode as HTMLElement, imageOptions);
                        const link = document.createElement('a');
                        link.download = `${fileNameBase}${suffix}.${format}`;
                        link.href = url;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    }

                    await new Promise(r => setTimeout(r, 250));
                }
            }
        } catch (error) {
            console.error('Download failed', error);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-full overflow-hidden relative bg-white dark:bg-black">
            {/* Hidden container for multi-page download */}
            {effectiveTemplate && (
                <div
                    ref={hiddenPrintContainerRef}
                    style={{ position: 'fixed', top: '-10000px', left: '-10000px', opacity: 0, pointerEvents: 'none', zIndex: -1 }}
                >
                    {pages.map((pageMembers, index) => (
                        <div key={index} id={`print-page-${index}`}>
                            <TemplateRenderer
                                template={effectiveTemplate}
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

                <div className="flex-1 px-6 py-4 overflow-y-auto space-y-4">
                    <MonthPicker
                        monthOffset={monthOffset}
                        onMonthChange={handleMonthOffsetChange}
                    />

                    <TemplateSelector
                        templates={flyerTemplates}
                        value={selectedTemplateId}
                        onChange={handleTemplateChange}
                    />

                    <h3 className="text-slate-900 dark:text-white text-sm font-bold uppercase tracking-wider flex justify-between items-center">
                        <span>Celebrantes ({anniversaryMembers.length})</span>
                        {pages.length > 1 && (
                            <span className="text-xs normal-case bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
                                {pages.length} páginas
                            </span>
                        )}
                    </h3>

                    <div className="space-y-2">
                        <AnniversaryList
                            members={anniversaryMembers}
                            targetMonth={targetMonth}
                            targetYear={targetYear}
                            onToggleExclusion={toggleExclusion}
                            excludedIds={excludedMemberIds}
                            showTimeBadge
                        />
                    </div>
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-slate-800/50">
                    <DownloadPanel
                        printRef={printRef}
                        canvasWidth={canvasWidth}
                        canvasHeight={canvasHeight}
                        fileName={`Volante_${monthName}_${targetYear}`}
                        disabled={!effectiveTemplate || !isImgLoaded || visibleMembers.length === 0}
                        onDownload={handleDownload}
                    />
                </div>
            </div>

            {/* Preview Area */}
            <div className={clsx(
                activeTab === 'preview' ? 'flex' : 'hidden',
                'lg:flex flex-1 relative'
            )}>
                {effectiveTemplate ? (
                    <PreviewCanvas
                        template={effectiveTemplate}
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

                {/* Page navigation overlay for multi-page flyers */}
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
            </div>
        </div>
    );
};

export default Flyers;