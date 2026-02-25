import React, { useState, useEffect, useRef, useCallback } from 'react';

import Img, { type ImgStatus } from '@/components/UI/Img';
import { BUILT_IN_TEMPLATES } from '@/db/seed';
import { useModal } from '@/hooks/useModal';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/useToast';

import type { ElementKey, ElementVariable, NewTemplate, Template, TemplateElement } from '@/types';

type AddElementOptions = {
    label: string
    key: ElementKey
    content?: string
    altContent?: string
    variable?: ElementVariable
    type?: 'text' | 'list'
}

const ANNIVERSARY_LIST_DATA = [
    {
        name: "Juan Pérez",
        date: "15/05/2022"
    }, {
        name: "Maria L.",
        date: "20/05/1999"
    }
]

const Templates: React.FC = () => {
    const [status, setStatus] = useState<ImgStatus>("loading");
    const { templates, updateTemplate, deleteTemplate, addTemplate } = useTemplate()
    const [groupName] = useSetting('groupName')
    const [selectedType, setSelectedType] = useState<'certificate' | 'flyer'>('flyer');
    const [currentTemplate, setCurrentTemplate] = useState<Template | NewTemplate | null>(null);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [showAltText, setShowAltText] = useState(false)
    const toast = useToast()

    // Editor View State
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [tool, setTool] = useState<'select' | 'hand'>('select');

    // Notification & Modal State
    const modal = useModal()

    // Interaction States
    const [isDragging, setIsDragging] = useState(false);
    const [isPanning, setIsPanning] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeHandle, setResizeHandle] = useState<string | null>(null);
    const [isSpacePressed, setIsSpacePressed] = useState(false);

    // Default Fallback Dimensions
    const DEFAULT_WIDTH = 500;
    const DEFAULT_HEIGHT = 700;

    // Refs for drag/resize calculations
    const dragStartPos = useRef<{ x: number, y: number } | null>(null);
    const elementStartSnapshot = useRef<TemplateElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const canvasContainerRef = useRef<HTMLDivElement>(null);

    // Antes del return
    const fitToScreen = useCallback(() => {
        if (!canvasContainerRef.current || !currentTemplate) return;

        const container = canvasContainerRef.current;
        const padding = 40
        const availW = container.clientWidth - padding;
        const availH = container.clientHeight - padding;

        const templateWidth = currentTemplate.width || DEFAULT_WIDTH;
        const templateHeight = currentTemplate.height || DEFAULT_HEIGHT;

        const scaleX = availW / templateWidth;
        const scaleY = availH / templateHeight;

        const fitScale = Math.min(scaleX, scaleY, 1);
        setZoom(fitScale);
        setPan({ x: 0, y: 0 });
    }, [currentTemplate]);

    // Font Options
    const FONT_OPTIONS = [
        { name: 'Inter (Default)', value: "'Inter', sans-serif" },
        { name: 'Roboto', value: "'Roboto', sans-serif" },
        { name: 'Montserrat', value: "'Montserrat', sans-serif" },
        { name: 'Oswald', value: "'Oswald', sans-serif" },
        { name: 'Lora', value: "'Lora', serif" },
        { name: 'Merriweather', value: "'Merriweather', serif" },
        { name: 'Playfair Display', value: "'Playfair Display', serif" },
        { name: 'Great Vibes', value: "'Great Vibes', cursive" },
        { name: 'Dancing Script', value: "'Dancing Script', cursive" },
        { name: 'Pacifico', value: "'Pacifico', cursive" },
    ];

    useEffect(() => {

        // Keyboard shortcuts for Hand tool (SpaceBar)
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;

            const isTyping =
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable;

            if (isTyping) return;

            if (e.code === 'Space' && !e.repeat) {
                e.preventDefault();
                setIsSpacePressed(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                setIsSpacePressed(false);
                setIsPanning(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        // Auto fit
        if (currentTemplate && canvasContainerRef.current) {
            fitToScreen();
        }
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [currentTemplate, fitToScreen]);

    const activeTool = isSpacePressed ? 'hand' : tool;

    const handleCreateNew = () => {
        const whiteSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="500" height="700">
        <rect width="100%" height="100%" fill="#d4d4d8"/>
        </svg>
        `;
        const blob = new Blob([whiteSvg], { type: 'image/svg+xml' });
        const blobUrl = URL.createObjectURL(blob);

        const newTemplate: NewTemplate = {
            name: `Nuevo ${selectedType === 'certificate' ? 'Certificado' : 'Volante'}`,
            type: selectedType,
            backgroundUrl: blobUrl,
            backgroundBlob: blob,
            width: DEFAULT_WIDTH,
            height: DEFAULT_HEIGHT,
            elements: []
        };
        setCurrentTemplate(newTemplate);
        setSelectedElementId(null);
        setZoom(1);
        setPan({ x: 0, y: 0 });
    };

    const handleSave = async () => {
        if (!currentTemplate) return;
        try {
            if ('id' in currentTemplate) {
                await updateTemplate(currentTemplate)
            } else {
                await addTemplate(currentTemplate);
            }
            toast.success('Plantilla guardada correctamente');
        } catch (error) {
            toast.error('Error al guardar la plantilla');
            console.error(error);

        }
    };

    const handleDelete = () => {
        if (currentTemplate && 'id' in currentTemplate) {
            modal.open({
                title: "¿Eliminar la plantilla?",
                variant: 'danger',
                description: 'Esta acción no se puede deshacer. Se perderá el diseño actual.',
                async onConfirm() {
                    await executeDelete()
                },
                cancelText: "Cancelar",
                confirmText: 'Eliminar'
            })
        }
    }

    const executeDelete = async () => {
        if (!currentTemplate || !('id' in currentTemplate)) return;
        try {
            await deleteTemplate(currentTemplate.id);
            setCurrentTemplate(null);
            toast.success('Plantilla eliminada');
        } catch {
            toast.error('Error al eliminar');
        }
    }

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !currentTemplate) return;

        const sizeLimit = 20

        if (file.size > sizeLimit * 1024 * 1024) {
            toast.error(`La imagen es demasiado grande. Por favor usa una imagen menor a ${sizeLimit}MB.`);
            return;
        }

        // Create Object URL for immediate display
        const objectUrl = URL.createObjectURL(file);

        // Create an image object to get dimensions
        const img = new Image();
        img.onload = () => {
            setCurrentTemplate({
                ...currentTemplate,
                backgroundUrl: objectUrl, // Use blob URL for display
                backgroundBlob: file, // Store the actual File/Blob object
                width: img.naturalWidth,
                height: img.naturalHeight
            });
        };
        img.src = objectUrl;
    };

    const handleResetTemplate = async () => {
        if (!currentTemplate || !('id' in currentTemplate)) return
        const template = BUILT_IN_TEMPLATES.find((template) => template.id === currentTemplate.id)
        if (template) {
            await updateTemplate(template)
            setCurrentTemplate(template)
            toast.success('Plantilla reseteada')
        }
    }

    const addElement = ({
        key, label, content, variable, altContent, type = 'text'
    }: AddElementOptions) => {
        if (!currentTemplate) return;

        const templateWidth = currentTemplate.width || DEFAULT_WIDTH;
        const templateHeight = currentTemplate.height || DEFAULT_HEIGHT;

        const newElement: TemplateElement = {
            id: Date.now().toString(),
            type,
            label,
            content,
            altContent,
            key,
            variable,
            x: templateWidth / 2,
            y: templateHeight / 2,
            width: 200,
            height: 50,
            fontSize: 20,
            color: '#000000',
            fontFamily: "'Inter', sans-serif",
            align: 'center',
            fontWeight: 'normal',
            rotation: 0
        };
        setCurrentTemplate({
            ...currentTemplate,
            elements: [...currentTemplate.elements, newElement]
        });
        setSelectedElementId(newElement.id);
    };

    const updateElement = (id: string, updates: Partial<TemplateElement>) => {
        if (!currentTemplate) return;
        setCurrentTemplate({
            ...currentTemplate,
            elements: currentTemplate.elements.map(el => el.id === id ? { ...el, ...updates } : el)
        });
    };

    const removeElement = (id: string) => {
        if (!currentTemplate) return;
        setCurrentTemplate({
            ...currentTemplate,
            elements: currentTemplate.elements.filter(el => el.id !== id)
        });
        setSelectedElementId(null);
    };

    // --- MOUSE HANDLERS ---

    const handleMouseDownContainer = (e: React.MouseEvent) => {
        if (activeTool === 'hand' || e.button === 1) { // Middle mouse or Hand Tool
            setIsPanning(true);
            dragStartPos.current = { x: e.clientX, y: e.clientY };
            // Deselect elements when starting to pan
            setSelectedElementId(null);
        } else {
            // Select tool on background: deselect
            if (e.target === e.currentTarget) {
                setSelectedElementId(null);
            }
        }
    };

    const handleMouseDownElement = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();

        if (activeTool === 'hand') {
            setIsPanning(true);
            dragStartPos.current = { x: e.clientX, y: e.clientY };
            return;
        }

        setSelectedElementId(id);
        setIsDragging(true);
        dragStartPos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseDownHandle = (e: React.MouseEvent, handle: string, id: string) => {
        e.stopPropagation();
        if (activeTool === 'hand') return;

        e.preventDefault(); // Prevent text selection
        setSelectedElementId(id);
        setIsResizing(true);
        setResizeHandle(handle);
        dragStartPos.current = { x: e.clientX, y: e.clientY };

        const el = currentTemplate?.elements.find(e => e.id === id);
        if (el) {
            elementStartSnapshot.current = { ...el };
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!dragStartPos.current) return;

        // 0. Panning Logic (Moves the Canvas)
        if (isPanning) {
            const deltaX = e.clientX - dragStartPos.current.x;
            const deltaY = e.clientY - dragStartPos.current.y;

            setPan(prev => ({
                x: prev.x + deltaX,
                y: prev.y + deltaY
            }));

            dragStartPos.current = { x: e.clientX, y: e.clientY };
            return;
        }

        if (!currentTemplate) return;

        // Calculate deltas adjusting for zoom level for internal elements
        const rawDx = e.clientX - dragStartPos.current.x;
        const rawDy = e.clientY - dragStartPos.current.y;

        const dx = rawDx / zoom;
        const dy = rawDy / zoom;

        // 1. Dragging Elements
        if (isDragging && selectedElementId) {
            const element = currentTemplate.elements.find(el => el.id === selectedElementId);
            if (element) {
                updateElement(selectedElementId, {
                    x: element.x + dx,
                    y: element.y + dy
                });
            }
            dragStartPos.current = { x: e.clientX, y: e.clientY };
        }

        // 2. Resizing Elements (with Rotation Support)
        if (isResizing && selectedElementId && resizeHandle && elementStartSnapshot.current) {
            const currentEl = currentTemplate.elements.find(e => e.id === selectedElementId);
            if (!currentEl) return;

            let newW = currentEl.width || 100;
            let newH = currentEl.height || 50;
            let newX = currentEl.x;
            let newY = currentEl.y;

            // Rotate delta vector into local space to determine width/height changes correctly
            const rotation = currentEl.rotation || 0;
            const rad = (rotation * Math.PI) / 180;
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);

            // Rotate the global dx/dy by -theta to get local dx/dy
            const localDx = dx * cos + dy * sin;
            const localDy = -dx * sin + dy * cos;

            let dW = 0;
            let dH = 0;
            let dCx = 0; // Local center X shift
            let dCy = 0; // Local center Y shift

            if (resizeHandle.includes('e')) { // East
                dW = localDx;
                dCx = localDx / 2;
            }
            if (resizeHandle.includes('w')) { // West
                dW = -localDx;
                dCx = localDx / 2;
            }
            if (resizeHandle.includes('s')) { // South
                dH = localDy;
                dCy = localDy / 2;
            }
            if (resizeHandle.includes('n')) { // North
                dH = -localDy;
                dCy = localDy / 2;
            }

            newW += dW;
            newH += dH;

            // Rotate the local center shift back to global space to update position
            // globalX = localX * cos - localY * sin
            // globalY = localX * sin + localY * cos
            const globalShiftX = dCx * cos - dCy * sin;
            const globalShiftY = dCx * sin + dCy * cos;

            newX += globalShiftX;
            newY += globalShiftY;

            // Min constraints
            if (newW < 20) newW = 20;
            if (newH < 20) newH = 20;

            updateElement(selectedElementId, {
                width: newW,
                height: newH,
                x: newX,
                y: newY
            });

            // Update drag start pos for next frame
            dragStartPos.current = { x: e.clientX, y: e.clientY };
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsResizing(false);
        setIsPanning(false);
        setResizeHandle(null);
        dragStartPos.current = null;
        elementStartSnapshot.current = null;
    };

    // Zoom Controls
    const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 3.0));
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.2));
    const handleResetView = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    };

    const isElementAdded = (key: string) => {
        return currentTemplate?.elements.some(el => el.key === key);
    };

    const selectedElement = currentTemplate?.elements.find(el => el.id === selectedElementId);
    const filteredTemplates = templates.filter(t => t.type === selectedType);
    const elementIsGroup = selectedElement?.key === 'groupName'

    // Helpers for handle styles
    const handleStyle = "absolute w-3 h-3 bg-white border border-primary z-50 rounded-full";
    const getCursor = () => {
        if (isPanning) return 'grabbing';
        if (activeTool === 'hand') return 'grab';
        return 'default';
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!selectedElement) return

        updateElement(selectedElement.id, { content: e.target.value })
    }

    const handleAltContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!selectedElement) return

        updateElement(selectedElement.id, { altContent: e.target.value })
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const monthName = currentDate.toLocaleDateString('es-ES', { month: 'long' });

    function getElementContent(e: TemplateElement): string {
        if (e.altContent && showAltText) return e.altContent
        if (e.key === 'groupName') return groupName ?? 'Grupo'
        if (e.key === 'month') return monthName
        if (e.key === 'year') return String(currentYear)

        return e.content ?? ''
    }

    return (
        <div className="flex flex-col h-full overflow-hidden relative" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
            {/* Toolbar */}
            <div className="bg-white dark:bg-slate-900 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0 z-20 shadow-sm relative">
                <div className="flex items-center gap-4">
                    <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                        <button
                            onClick={() => { setSelectedType('certificate'); setCurrentTemplate(null); }}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${selectedType === 'certificate' ? 'bg-white dark:bg-slate-700 shadow text-primary' : 'text-slate-500'}`}
                        >
                            Certificados
                        </button>
                        <button
                            onClick={() => { setSelectedType('flyer'); setCurrentTemplate(null); }}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${selectedType === 'flyer' ? 'bg-white dark:bg-slate-700 shadow text-primary' : 'text-slate-500'}`}
                        >
                            Volantes
                        </button>
                    </div>
                    <select
                        className="text-sm border-slate-300 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white"
                        onChange={(e) => {
                            const t = templates.find(t => t.id === Number(e.target.value));
                            setCurrentTemplate(t || null);
                            handleResetView();
                        }}
                        value={(currentTemplate && ('id' in currentTemplate)) ? currentTemplate.id : ''}
                    >
                        <option value="">Seleccionar Plantilla...</option>
                        {filteredTemplates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <button onClick={handleCreateNew} className="text-primary text-sm font-medium hover:underline">+ Crear Nueva</button>
                </div>

                {/* Center Tools */}
                {currentTemplate && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 gap-1 border border-slate-200 dark:border-slate-700">
                        <button
                            onClick={() => setTool('select')}
                            className={`p-1.5 rounded-md transition-all ${tool === 'select' ? 'bg-white dark:bg-slate-600 shadow text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                            title="Herramienta Selección (V)"
                        >
                            <span className="material-symbols-outlined text-[20px]">near_me</span>
                        </button>
                        <button
                            onClick={() => setTool('hand')}
                            className={`p-1.5 rounded-md transition-all ${tool === 'hand' ? 'bg-white dark:bg-slate-600 shadow text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                            title="Herramienta Mano (Espacio)"
                        >
                            <span className="material-symbols-outlined text-[20px]">hand_gesture</span>
                        </button>
                    </div>
                )}

                {currentTemplate && (
                    <div className="flex gap-2">
                        {currentTemplate.isBuiltIn ? (
                            <button onClick={handleResetTemplate} className="text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                                Reset
                            </button>
                        ) : (
                            <button onClick={handleDelete} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-lg text-sm font-medium transition-colors" disabled={currentTemplate.isBuiltIn}>
                                Eliminar
                            </button>
                        )}
                        <button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors flex items-center gap-2">
                            <span className="material-symbols-outlined text-lg">save</span> Guardar
                        </button>
                    </div>
                )}
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar Controls */}
                {currentTemplate ? (
                    <aside className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col overflow-y-auto z-10 shrink-0 shadow-lg">
                        {/* Section: Template Info */}
                        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-bold">
                                <span className="material-symbols-outlined text-primary">settings_applications</span>
                                Configuración General
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Nombre Plantilla</label>
                                    <input
                                        type="text"
                                        value={currentTemplate.name}
                                        onChange={(e) => setCurrentTemplate({ ...currentTemplate, name: e.target.value })}
                                        className="w-full text-sm border-slate-300 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white px-3 py-2 focus:ring-primary focus:border-primary"
                                        disabled={currentTemplate.isBuiltIn}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Dimensiones (px)</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-[10px] text-slate-400 mb-1">Ancho</label>
                                            <input
                                                type="number"
                                                value={currentTemplate.width || DEFAULT_WIDTH}
                                                onChange={(e) => setCurrentTemplate({ ...currentTemplate, width: parseInt(e.target.value) })}
                                                className="w-full text-sm border-slate-300 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white px-3 py-2"
                                                disabled={currentTemplate.isBuiltIn}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] text-slate-400 mb-1">Alto</label>
                                            <input
                                                type="number"
                                                value={currentTemplate.height || DEFAULT_HEIGHT}
                                                onChange={(e) => setCurrentTemplate({ ...currentTemplate, height: parseInt(e.target.value) })}
                                                className="w-full text-sm border-slate-300 dark:border-slate-700 rounded-lg dark:bg-slate-800 dark:text-white px-3 py-2"
                                                disabled={currentTemplate.isBuiltIn}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Fondo</label>
                                    <div className="flex flex-col gap-2">
                                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 relative group">
                                            <Img
                                                src={currentTemplate.backgroundUrl}
                                                alt="Fondo"
                                                imgClassName="object-contain"
                                            />
                                            {!currentTemplate.isBuiltIn && (
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className="bg-white text-slate-900 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg"
                                                        disabled={currentTemplate.isBuiltIn}
                                                    >
                                                        Cambiar Imagen
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/png, image/jpeg, image/jpg"
                                            ref={fileInputRef}
                                            className="hidden"
                                            onChange={handleImageUpload}
                                            disabled={currentTemplate.isBuiltIn}
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1">Al subir una imagen, el lienzo se ajustará automáticamente a su tamaño.</p>
                                </div>
                            </div>
                        </div>

                        {/* Section: Add Fields */}
                        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider flex items-center gap-2">
                                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                                Añadir Elementos
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                {selectedType === 'certificate' ? (
                                    <>
                                        <button disabled={isElementAdded('memberName')} onClick={() => addElement({ label: 'Nombre', key: 'memberName', content: 'Se presenta a {NOMBRE}', variable: '{NOMBRE}' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Nombre</button>
                                        <button disabled={isElementAdded('date')} onClick={() => addElement({ label: 'Fecha', key: 'date', variable: '{00/00/0000}', content: 'Fecha de emision: {00/00/0000}' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Fecha</button>
                                        <button disabled={isElementAdded('yearsText')} onClick={() => addElement({ label: 'Años', key: 'yearsText', variable: '{00}', content: 'En celebracion de {00} años', altContent: 'en reconocimiento por la celebracion de\nun nuevo año de sobriedad' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Años</button>
                                        <button disabled={isElementAdded('phrase')} onClick={() => addElement({ label: 'Frase', key: 'phrase', content: 'tu esfuerzo es ...' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Frase</button>
                                        <button disabled={isElementAdded('groupName')} onClick={() => addElement({ label: 'Grupo', key: 'groupName' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Grupo</button>
                                    </>
                                ) : (
                                    <>
                                        <button disabled={isElementAdded('groupName')} onClick={() => addElement({ label: 'Grupo', key: 'groupName' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors col-span-2 disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Grupo</button>
                                        <button disabled={isElementAdded('month')} onClick={() => addElement({ label: 'Mes', key: 'month' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Mes</button>
                                        <button disabled={isElementAdded('year')} onClick={() => addElement({ label: 'Año', key: 'year' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Año</button>
                                        <button disabled={isElementAdded('anniversaryList')} onClick={() => addElement({ label: 'Lista', key: 'anniversaryList', type: 'list' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors col-span-2 disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed">Lista Aniversarios</button>
                                    </>
                                )}
                                <button onClick={() => addElement({ label: 'Texto Fijo', key: 'freeText', content: 'Texto libre' })} className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors col-span-2 border-dashed text-slate-400">Texto Libre</button>
                            </div>
                        </div>

                        {selectedElement && (
                            <div className="flex-1 p-5 bg-slate-50/50 dark:bg-slate-800/30 overflow-y-auto min-h-min">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-bold text-primary mb-0 uppercase tracking-wider flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[16px]">tune</span>
                                        Propiedades
                                    </h4>
                                    <button onClick={() => removeElement(selectedElementId!)} className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors" title="Eliminar">
                                        <span className="material-symbols-outlined text-[18px]">delete</span>
                                    </button>
                                </div>

                                <div className="flex flex-col gap-6">
                                    {/* Content Group */}
                                    <div className="space-y-2">
                                        <span className="text-xs font-bold text-slate-400 uppercase">Elemento</span>
                                        <div
                                            className="w-full h-10 bg-white dark:bg-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary transition-all"
                                        >
                                            {selectedElement.label}
                                        </div>
                                    </div>
                                    {(!!selectedElement.content || elementIsGroup) &&
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-400 uppercase">Contenido</label>
                                            {!!selectedElement.altContent &&
                                                <div className="flex items-center gap-2">
                                                    <label className="text-xs font-bold text-slate-400" htmlFor="showAlt">Ver texto Principal</label>
                                                    <input type="radio" checked={!showAltText} onChange={() => { setShowAltText(val => !val) }} />
                                                </div>
                                            }
                                            {!!selectedElement.variable && <p className="text-xs mt-2 font-bold text-slate-400">Variable: {selectedElement.variable}</p>}
                                            <textarea
                                                className="w-full field-sizing-content bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary transition-all"
                                                value={elementIsGroup ? groupName : selectedElement.content}
                                                onChange={elementIsGroup ? undefined : handleContentChange}
                                                readOnly={elementIsGroup}
                                                placeholder="Texto del elemento"
                                                onFocus={() => setIsSpacePressed(false)}
                                            />
                                        </div>
                                    }
                                    {!!selectedElement.altContent &&
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-400 uppercase">Texto Alternativo (sin año)</label>
                                            <div className="flex items-center gap-2">
                                                <label className="text-xs font-bold text-slate-400" htmlFor="showAlt">Ver texto Alternativo</label>
                                                <input type="radio" checked={showAltText} onChange={() => { setShowAltText(val => !val) }} />
                                            </div>
                                            <textarea
                                                className="w-full field-sizing-content bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary transition-all"
                                                value={selectedElement.altContent}
                                                onChange={handleAltContentChange}
                                                placeholder="Texto alternativo del elemento"
                                                onFocus={() => setIsSpacePressed(false)}
                                            />
                                        </div>
                                    }
                                    {/* Typography Group */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-slate-400 uppercase">Tipografía</label>

                                        <div className="grid grid-cols-1 gap-2 mb-2">
                                            <label className="block text-[10px] text-slate-500 mb-1">Fuente</label>
                                            <select
                                                className="w-full h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                                value={selectedElement.fontFamily || "'Inter', sans-serif"}
                                                onChange={(e) => updateElement(selectedElement.id, { fontFamily: e.target.value })}
                                            >
                                                {FONT_OPTIONS.map(font => (
                                                    <option key={font.name} value={font.value} style={{ fontFamily: font.value }}>{font.name}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-[10px] text-slate-500 mb-1">Tamaño (px)</label>
                                                <div className="relative">
                                                    <input
                                                        className="w-full h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg pl-3 pr-8 py-2 text-sm focus:ring-primary focus:border-primary"
                                                        type="number"
                                                        value={selectedElement.fontSize}
                                                        onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                                                    />
                                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 select-none">Aa</span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-[10px] text-slate-500 mb-1">Color</label>
                                                <div className="relative w-full h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden flex items-center p-1 cursor-pointer">
                                                    <input
                                                        type="color"
                                                        value={selectedElement.color}
                                                        onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                                                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                                                    />
                                                    <div className="h-full aspect-square rounded border border-black/10 shadow-sm" style={{ backgroundColor: selectedElement.color }}></div>
                                                    <span className="ml-2 text-xs font-mono text-slate-600 dark:text-slate-300 uppercase">{selectedElement.color}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg p-1 flex">
                                                {(['left', 'center', 'right'] as const).map((align) => (
                                                    <button
                                                        key={align}
                                                        onClick={() => updateElement(selectedElement.id, { align })}
                                                        className={`flex-1 h-8 rounded flex items-center justify-center transition-colors ${selectedElement.align === align ? 'bg-slate-200 dark:bg-slate-600 text-slate-900 dark:text-white' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                                                        title={`Alinear ${align}`}
                                                    >
                                                        <span className="material-symbols-outlined text-[18px]">
                                                            {align === 'left' ? 'format_align_left' : align === 'center' ? 'format_align_center' : 'format_align_right'}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                            <button
                                                onClick={() => updateElement(selectedElement.id, { fontWeight: selectedElement.fontWeight === 'bold' ? 'normal' : 'bold' })}
                                                className={`w-12 h-10 border border-slate-300 dark:border-slate-600 rounded-lg flex items-center justify-center transition-colors ${selectedElement.fontWeight === 'bold' ? 'bg-slate-200 dark:bg-slate-600 text-slate-900 dark:text-white border-slate-400' : 'bg-white dark:bg-slate-800 text-slate-400 hover:border-primary'}`}
                                                title="Negrita"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">format_bold</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Geometry Group */}
                                    <div className="space-y-3">
                                        <label className="text-xs font-bold text-slate-400 uppercase">Geometría</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Posición X</span></label>
                                                <input
                                                    type="number"
                                                    className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2"
                                                    value={Math.round(selectedElement.x)}
                                                    disabled
                                                />
                                            </div>
                                            <div>
                                                <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Posición Y</span></label>
                                                <input
                                                    type="number"
                                                    className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2"
                                                    value={Math.round(selectedElement.y)}
                                                    disabled
                                                />
                                            </div>
                                            <div>
                                                <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Ancho (W)</span></label>
                                                <input
                                                    type="number"
                                                    className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 focus:ring-primary focus:border-primary"
                                                    value={Math.round(selectedElement.width || 0)}
                                                    onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                                                />
                                            </div>
                                            <div>
                                                <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Alto (H)</span></label>
                                                <input
                                                    type="number"
                                                    className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 focus:ring-primary focus:border-primary"
                                                    value={Math.round(selectedElement.height || 0)}
                                                    onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Rotación (°)</span></label>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="range"
                                                        min="0" max="360" step="1"
                                                        className="flex-1 accent-primary h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                                        value={selectedElement.rotation || 0}
                                                        onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) })}
                                                    />
                                                    <input
                                                        type="number"
                                                        className="w-14 h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 focus:ring-primary focus:border-primary text-center"
                                                        value={selectedElement.rotation || 0}
                                                        onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </aside>
                ) : (
                    <div className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex items-center justify-center p-8 text-center text-slate-400 text-sm shrink-0">
                        Selecciona o crea una plantilla para comenzar a editar.
                    </div>
                )}

                {/* Canvas Container */}
                <div
                    className="flex-1 bg-slate-100 dark:bg-[#0d131a] relative overflow-hidden canvas-grid z-0 select-none"
                    style={{ cursor: getCursor() }}
                    onMouseDown={handleMouseDownContainer}
                    ref={canvasContainerRef}
                >
                    {currentTemplate ? (
                        <>
                            <div
                                className={`absolute bg-white shadow-2xl overflow-hidden origin-center will-change-transform`}
                                style={{
                                    top: '50%',
                                    left: '50%',
                                    width: `${currentTemplate.width || DEFAULT_WIDTH}px`,
                                    height: `${currentTemplate.height || DEFAULT_HEIGHT}px`,
                                    transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
                                    transition: isPanning ? 'none' : 'transform 0.1s ease-out'
                                }}
                            >
                                <Img
                                    alt="Background"
                                    imgClassName="object-cover select-none pointer-events-none"
                                    aspectRatio={String((currentTemplate.width ?? 1) / (currentTemplate.height ?? 1))}
                                    src={currentTemplate.backgroundUrl}
                                    statusP={status}
                                    onStatusChange={(s) => { setStatus(s) }}
                                />

                                {status === 'loaded' && currentTemplate.elements.map(el => {
                                    const isSelected = selectedElementId === el.id;
                                    return (
                                        <div
                                            key={el.id}
                                            onMouseDown={(e) => handleMouseDownElement(e, el.id)}
                                            className={`absolute flex items-center group ${isSelected ? 'outline-2 outline-primary bg-primary/5' : activeTool === 'select' ? 'hover:outline-1 hover:outline-dashed hover:outline-slate-400' : ''}`}
                                            style={{
                                                top: `${el.y}px`,
                                                left: `${el.x}px`,
                                                transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                                                width: el.width ? `${el.width}px` : 'auto',
                                                height: el.height ? `${el.height}px` : 'auto',
                                                cursor: activeTool === 'hand' ? 'grabbing' : isDragging ? 'grabbing' : 'grab',
                                                zIndex: isSelected ? 20 : 10,
                                                pointerEvents: 'auto'
                                            }}
                                        >
                                            {/* Resize Handles - Only when selected and tool is SELECT */}
                                            {isSelected && activeTool === 'select' && (
                                                <>
                                                    {/* Corners */}
                                                    <div className={`${handleStyle} -top-1.5 -left-1.5 cursor-nwse-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'nw', el.id)} />
                                                    <div className={`${handleStyle} -top-1.5 -right-1.5 cursor-nesw-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'ne', el.id)} />
                                                    <div className={`${handleStyle} -bottom-1.5 -left-1.5 cursor-nesw-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'sw', el.id)} />
                                                    <div className={`${handleStyle} -bottom-1.5 -right-1.5 cursor-nwse-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'se', el.id)} />

                                                    {/* Sides */}
                                                    <div className={`${handleStyle} top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'w', el.id)} />
                                                    <div className={`${handleStyle} top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'e', el.id)} />
                                                    <div className={`${handleStyle} left-1/2 -translate-x-1/2 -top-1.5 cursor-ns-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 'n', el.id)} />
                                                    <div className={`${handleStyle} left-1/2 -translate-x-1/2 -bottom-1.5 cursor-ns-resize`} onMouseDown={(e) => handleMouseDownHandle(e, 's', el.id)} />

                                                    {/* Toolbar overlay for actions - Counter rotate to keep it horizontal */}
                                                    <div
                                                        className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 shadow-xl rounded-lg flex items-center p-1.5 gap-1 z-50 border border-slate-200 dark:border-slate-600 animate-in fade-in zoom-in duration-100 pointer-events-auto cursor-default origin-bottom"
                                                        style={{ transform: `translateX(-50%) rotate(-${el.rotation || 0}deg)` }}
                                                    >
                                                        <button
                                                            className="size-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300"
                                                            onMouseDown={(e) => { e.stopPropagation(); updateElement(el.id, { fontSize: (el.fontSize || 20) - 2 }); }}
                                                            title="Reducir texto"
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">remove</span>
                                                        </button>
                                                        <span className="text-xs font-bold w-6 text-center text-slate-700 dark:text-slate-200 select-none">{el.fontSize}</span>
                                                        <button
                                                            className="size-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300"
                                                            onMouseDown={(e) => { e.stopPropagation(); updateElement(el.id, { fontSize: (el.fontSize || 20) + 2 }); }}
                                                            title="Aumentar texto"
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">add</span>
                                                        </button>
                                                        <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                                                        <button
                                                            className="size-7 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/30 rounded text-red-500"
                                                            onMouseDown={(e) => { e.stopPropagation(); removeElement(el.id); }}
                                                            title="Eliminar elemento"
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">delete</span>
                                                        </button>
                                                    </div>

                                                    {/* Dimensions Label - Counter rotate */}
                                                    <div
                                                        className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-75 pointer-events-none whitespace-nowrap"
                                                        style={{ transform: `translateX(-50%) rotate(-${el.rotation || 0}deg)` }}
                                                    >
                                                        {Math.round(el.width || 0)} x {Math.round(el.height || 0)}
                                                    </div>
                                                </>
                                            )}

                                            {el.type === 'list' ? (
                                                <div style={{
                                                    fontSize: `${el.fontSize}px`,
                                                    color: el.color,
                                                    fontWeight: el.fontWeight,
                                                    fontFamily: el.fontFamily || "'Inter', sans-serif",
                                                    width: '100%',
                                                    height: '100%',
                                                    overflow: 'hidden'
                                                }}>{ANNIVERSARY_LIST_DATA.map(({ date, name }, idx) => (
                                                    <div key={`${name}-${idx}`} style={{ justifyContent: el.align, }} className="flex items-center gap-4 mb-1">
                                                        <span className="font-bold">{name}</span>
                                                        <span className="font-bold">{date}</span>
                                                    </div>
                                                ))}
                                                </div>
                                            ) : (
                                                <span style={{
                                                    fontSize: `${el.fontSize}px`,
                                                    color: el.color,
                                                    fontFamily: el.fontFamily || "'Inter', sans-serif",
                                                    textAlign: el.align,
                                                    fontWeight: el.fontWeight,
                                                    display: 'block',
                                                    width: '100%',
                                                    whiteSpace: 'pre-wrap',
                                                    wordBreak: 'break-word'
                                                }}>
                                                    {getElementContent(el).toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Zoom Controls Overlay */}
                            <div className="absolute bottom-6 right-6 flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1.5 rounded-full shadow-xl border border-slate-200 dark:border-slate-700 z-50">
                                <button onClick={handleZoomOut} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
                                    <span className="material-symbols-outlined text-[18px]">remove</span>
                                </button>
                                <span className="text-xs font-bold w-10 text-center text-slate-700 dark:text-slate-300 select-none">{Math.round(zoom * 100)}%</span>
                                <button onClick={handleZoomIn} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
                                    <span className="material-symbols-outlined text-[18px]">add</span>
                                </button>
                                <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                                <button onClick={handleResetView} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors" title="Restablecer Vista">
                                    <span className="material-symbols-outlined text-[18px]">fullscreen</span>
                                </button>
                                <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                                <button
                                    onClick={fitToScreen}
                                    className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                                    title="Ajustar a Pantalla"
                                >
                                    <span className="material-symbols-outlined text-[18px]">center_focus_strong</span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex w-full h-full items-center justify-center text-slate-400">Selecciona una plantilla</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Templates;