import { jsPDF } from 'jspdf';
import { toPng, toJpeg } from 'html-to-image';
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import Img, { type ImgStatus } from '@/components/UI/Img';
import { useMember } from '@/hooks/members/useMembers';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/useToast';

import type { Member } from '@/types';

const Certificates: React.FC = () => {
    const location = useLocation()
    const { members } = useMember()
    const { templates: certTemplates } = useTemplate({ type: 'certificate' })
    const [groupName] = useSetting('groupName')
    const [selectedMemberId, setSelectedMemberId] = useState<string>('');
    const [imgStatus, setImgStatus] = useState<ImgStatus>("loading");
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
    const [years, setYears] = useState(1);
    const [hasYear, setHasYear] = useState(true);
    const [emissionDate, setEmissionDate] = useState(new Date().toISOString().split('T')[0]);
    const toast = useToast()

    const isLoaded = imgStatus == 'loaded'

    // UI State for Mobile/Tablet
    const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');

    // Pan & Zoom State
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const previewContainerRef = useRef<HTMLDivElement>(null);

    // Searchable Dropdown State
    const [searchTerm, setSearchTerm] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Download State
    const printRef = useRef<HTMLDivElement>(null);
    const [downloadFormat, setDownloadFormat] = useState<'png' | 'jpg' | 'pdf'>('png');
    const [isDownloading, setIsDownloading] = useState(false);

    // Helper to get current template dimensions
    const selectedTemplate = certTemplates.find(t => t.id?.toString() === selectedTemplateId);
    const canvasWidth = selectedTemplate?.width || 800;
    const canvasHeight = selectedTemplate?.height || 600;

    useEffect(() => {
        if (location.state && location.state.selectedMemberId) {
            const memberIdStr = location.state.selectedMemberId.toString();
            const foundMember = members.find(mem => mem.id?.toString() === memberIdStr);
            if (foundMember) {
                updateMemberSelection(memberIdStr, foundMember);
            }
        }
    }, [location, members])

    // Click outside listener to close dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);

        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [])

    useEffect(() => {
        if (certTemplates.length > 0) {
            setSelectedTemplateId(certTemplates[0].id?.toString() || '');
        }
    }, [certTemplates]);

    // Auto-Fit Effect
    useEffect(() => {
        if (selectedTemplate && previewContainerRef.current) {
            fitToScreen();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedTemplate, activeTab]);

    const updateMemberSelection = (id: string, m: Member) => {
        setSelectedMemberId(id);
        setSearchTerm(m.name);

        const isYearLess = m.sobrietyDate.startsWith('0000');
        setHasYear(!isYearLess);

        if (isYearLess) {
            setYears(0);
        } else {
            const start = new Date(m.sobrietyDate);
            const now = new Date();
            const diff = now.getFullYear() - start.getFullYear();
            setYears(diff > 0 ? diff : 1);
        }
    };

    const handleSelectMember = (m: Member) => {
        if (m.id) {
            updateMemberSelection(m.id.toString(), m);
            setIsDropdownOpen(false);
        }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchTerm(value);
        setIsDropdownOpen(true);
        if (value === '') {
            setSelectedMemberId('');
        }
    };

    // --- Pan & Zoom Logic ---

    const fitToScreen = () => {
        if (!previewContainerRef.current) return;
        const container = previewContainerRef.current;
        const padding = 40;
        const availW = container.clientWidth - padding;
        const availH = container.clientHeight - padding;

        const scaleX = availW / canvasWidth;
        const scaleY = availH / canvasHeight;

        const fitScale = Math.min(scaleX, scaleY, 1); // Never auto-zoom larger than 100% initially
        setZoom(fitScale);
        setPan({ x: 0, y: 0 });
    };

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
        // Optional: Enable wheel zooming if desired, currently sticking to buttons for simplicity on mobile
        // but adding standard ctrl+wheel behavior logic:
        if (e.ctrlKey) {
            e.preventDefault();
            const delta = -e.deltaY * 0.001;
            setZoom(z => Math.max(0.1, Math.min(3, z + delta)));
        }
    };

    const zoomIn = () => setZoom(z => Math.min(3, z + 0.1));
    const zoomOut = () => setZoom(z => Math.max(0.1, z - 0.1));

    // --- Download Logic ---

    const handleDownload = async () => {
        if (!printRef.current || !currentMember || !selectedTemplate) return;

        setIsDownloading(true);

        const container = document.createElement('div');
        try {
            const clone = printRef.current.cloneNode(true) as HTMLElement;
            container.style.position = 'fixed';
            container.style.top = '-50000px';
            container.style.left = '-50000px';
            container.appendChild(clone);
            document.body.appendChild(container);

            const imageOptions = { canvasWidth: canvasWidth, canvasHeight: canvasHeight }
            const fileName = `Diploma_${currentMember.name.replace(/\s+/g, '_')}`;

            if (downloadFormat === 'pdf') {
                const pngUrl = await toPng(clone, imageOptions);
                const pdf = new jsPDF({
                    orientation: canvasWidth > canvasHeight ? 'l' : 'p',
                    unit: 'px',
                    format: [canvasWidth, canvasHeight]
                });
                pdf.addImage(pngUrl, 'PNG', 0, 0, canvasWidth, canvasHeight);
                pdf.save(`${fileName}.pdf`);
            } else {
                const urlPromise = downloadFormat === 'png' ? toPng(clone, imageOptions) : toJpeg(clone, imageOptions);
                const link = document.createElement('a');
                link.download = `${fileName}.${downloadFormat}`;
                link.href = await urlPromise
                link.click();
            }

        } catch (error) {
            console.error('Download failed', error);
            toast.error('Hubo un error al generar la descarga.');
        } finally {
            requestAnimationFrame(() => {
                document.body.removeChild(container);

            })
            setIsDownloading(false);
        }
    };

    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedTemplateId(e.target.value)
        /* setIsLoadingImg(true) */
    }

    const currentMember = members.find(m => m.id?.toString() === selectedMemberId);
    const memberName = currentMember ? currentMember.name : "Nombre Miembro";

    const filteredMembers = members.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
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
            {/* Controls */}
            <aside className={`${activeTab === 'editor' ? 'flex' : 'hidden'} lg:flex w-full lg:w-100 flex-col border-r border-gray-200 dark:border-gray-800 bg-surface-light dark:bg-surface-dark overflow-y-auto z-10 h-full`}>
                <div className="p-6 md:p-8 flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-primary mb-1">
                            <span className="material-symbols-outlined">workspace_premium</span>
                            <span className="text-sm font-bold uppercase tracking-wider">Certificación</span>
                        </div>
                        <h1 className="text-2xl font-black leading-tight">Generar Diploma</h1>
                        <p className="text-slate-500 text-sm">Selecciona un miembro y personaliza.</p>
                    </div>
                    <hr className="border-gray-100 dark:border-gray-700" />

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5 relative" ref={dropdownRef}>
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Buscar Miembro</span>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    onFocus={() => setIsDropdownOpen(true)}
                                    placeholder="Escribe para buscar..."
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-3 pl-3 pr-10 text-sm focus:border-primary focus:ring-primary dark:text-white"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none material-symbols-outlined text-[20px]">
                                    {isDropdownOpen ? 'arrow_drop_up' : 'arrow_drop_down'}
                                </span>
                            </div>

                            {isDropdownOpen && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl max-h-60 overflow-y-auto z-50">
                                    {filteredMembers.length > 0 ? (
                                        filteredMembers.map(m => (
                                            <button
                                                key={m.id}
                                                onClick={() => handleSelectMember(m)}
                                                className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border-b border-slate-50 dark:border-slate-700/50 last:border-0 flex items-center justify-between"
                                            >
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">{m.name}</span>
                                                {m.id?.toString() === selectedMemberId && (
                                                    <span className="material-symbols-outlined text-primary text-[18px]">check</span>
                                                )}
                                            </button>
                                        ))
                                    ) : (
                                        <div className="px-4 py-3 text-sm text-slate-500 text-center">No se encontraron resultados</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Plantilla</span>
                            <select onChange={handleTemplateChange} value={selectedTemplateId} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-3 px-3 text-sm focus:border-primary focus:ring-primary">
                                {certTemplates.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </label>

                        <div className="grid grid-cols-2 gap-4">
                            <label className={`flex flex-col gap-1.5 ${!hasYear ? 'opacity-50 pointer-events-none' : ''}`}>
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Años Sobriedad</span>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={years}
                                        onChange={(e) => setYears(parseInt(e.target.value))}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-2.5 px-3 text-sm focus:border-primary focus:ring-primary"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-medium">AÑOS</span>
                                </div>
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Fecha Emisión</span>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-2.5 px-3 text-sm focus:border-primary focus:ring-primary"
                                    value={emissionDate}
                                    onChange={(e) => setEmissionDate(e.target.value)}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="mt-auto pt-4 flex flex-col gap-3">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Descargar Como</label>
                            <div className="flex gap-2 mb-3">
                                <button
                                    onClick={() => setDownloadFormat('png')}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded-md border ${downloadFormat === 'png' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                                    disabled={isDownloading}
                                >PNG</button>
                                <button
                                    onClick={() => setDownloadFormat('jpg')}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded-md border ${downloadFormat === 'jpg' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                                    disabled={isDownloading}
                                >JPG</button>
                                <button
                                    onClick={() => setDownloadFormat('pdf')}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded-md border ${downloadFormat === 'pdf' ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                                    disabled={isDownloading}
                                >PDF</button>
                            </div>
                            <button
                                onClick={handleDownload}
                                disabled={isDownloading || !selectedTemplate || !isLoaded || !selectedMemberId}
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
            </aside>

            {/* Preview Area */}
            <main
                ref={previewContainerRef}
                className={`${activeTab === 'preview' ? 'flex' : 'hidden'} lg:flex flex-1 bg-gray-100 dark:bg-[#0f151c] relative items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing canvas-grid`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
            >
                {selectedTemplate ? (
                    <>
                        <div
                            style={{
                                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                                transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                                transformOrigin: 'center',
                                willChange: 'transform'
                            }}
                        >
                            <div
                                ref={printRef}
                                className={`relative bg-white text-black shadow-2xl overflow-hidden shrink-0 transition-colors}`}
                                style={{ width: `${canvasWidth}px`, height: `${canvasHeight}px` }}
                            >
                                <Img
                                    src={selectedTemplate.backgroundUrl}
                                    alt="Background"
                                    imgClassName="object-cover"
                                    aspectRatio={selectedTemplate && String((selectedTemplate.width ?? 1) / (selectedTemplate.height ?? 1))}
                                    statusP={imgStatus}
                                    onStatusChange={(s) => { setImgStatus(s) }}
                                />

                                {imgStatus === 'loaded' && selectedTemplate.elements.map(el => {
                                    let content = (el.content ?? el.label).toUpperCase();
                                    if (el.key === 'memberName') {
                                        content = (el.content)?.replace(/{nombre}/i, memberName).toUpperCase() ?? ''
                                    };
                                    if (el.key === 'date') {
                                        const [y, m, d] = emissionDate.split('-');
                                        content = (el.content)?.replace('{00/00/0000}', `${d}/${m}/${y}`).toUpperCase() ?? ``
                                    }
                                    if (el.key === 'yearsText') {
                                        const timeUnit = years === 1 ? 'año' : 'años'
                                        content = (hasYear ?
                                            (el.content ?? '').replace(/años/i, timeUnit).replace('{00}', `${years}`)
                                            :
                                            (el.altContent ?? '')
                                        ).toUpperCase();
                                    }
                                    if (el.key === 'groupName') content = groupName?.toUpperCase() ?? "";

                                    return (
                                        <div
                                            key={el.id}
                                            className="absolute"
                                            style={{
                                                top: `${el.y}px`,
                                                left: `${el.x}px`,
                                                transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                                                width: el.width ? `${el.width}px` : 'auto',
                                                height: el.height ? `${el.height}px` : 'auto',
                                                fontSize: `${el.fontSize}px`,
                                                color: el.color,
                                                textAlign: el.align,
                                                fontWeight: el.fontWeight,
                                                fontFamily: el.fontFamily || "'Inter', sans-serif",
                                                whiteSpace: 'pre-wrap',
                                                wordBreak: 'break-word',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            {content}
                                        </div>
                                    );
                                })}
                            </div>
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
                    <div className="text-slate-500">Cargando plantillas...</div>
                )}
            </main>
        </div>
    );
};

export default Certificates;