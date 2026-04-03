import React, { useState, useRef, useCallback, useEffect } from 'react';

import { BUILT_IN_TEMPLATES } from '@/db/seed';
import { useModal } from '@/hooks/useModal';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/useToast';

import {
  EditorToolbar,
  TemplateConfig,
  ElementPalette,
  ElementPropertiesPanel,
  CanvasContainer,
} from '@/components/features/templates';

import type { ElementKey, ElementVariable, NewTemplate, Template, TemplateElement } from '@/types';

type AddElementOptions = {
    label: string
    key: ElementKey
    content?: string
    altContent?: string
    variable?: ElementVariable
    type?: 'text' | 'list'
}

const DEFAULT_WIDTH = 500;
const DEFAULT_HEIGHT = 700;

const Templates: React.FC = () => {
    const { templates, updateTemplate, deleteTemplate, addTemplate } = useTemplate()
    const [groupName] = useSetting('groupName')
    const [selectedType, setSelectedType] = useState<'certificate' | 'flyer'>('flyer');
    const [currentTemplate, setCurrentTemplate] = useState<Template | NewTemplate | null>(null);
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const toast = useToast()

    const [tool, setTool] = useState<'select' | 'hand'>('select');

    const modal = useModal()

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [isPanning, setIsPanning] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeHandle, setResizeHandle] = useState<string | null>(null);

    const dragStartPos = useRef<{ x: number, y: number } | null>(null);
    const elementStartPos = useRef<{ x: number, y: number } | null>(null);
    const elementStartSnapshot = useRef<TemplateElement | null>(null);
    const canvasRef = useRef<HTMLDivElement>(null);
    const selectedElementIdRef = useRef<string | null>(null);

    const selectedElement = currentTemplate?.elements.find(el => el.id === selectedElementId);
    const addedElementKeys = currentTemplate?.elements.map(el => el.key) ?? [];

    // Sync ref with state
    useEffect(() => {
        selectedElementIdRef.current = selectedElementId;
    }, [selectedElementId]);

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

    const handleMouseDownElement = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();

        if (tool === 'hand') return;

        setSelectedElementId(id);
        selectedElementIdRef.current = id;
        setIsDragging(true);
        dragStartPos.current = { x: e.clientX, y: e.clientY };
        
        const el = currentTemplate?.elements.find(e => e.id === id);
        if (el) {
            elementStartPos.current = { x: el.x, y: el.y };
        }
    };

    const handleMouseDownHandle = (e: React.MouseEvent, handle: string, id: string) => {
        e.stopPropagation();
        if (tool === 'hand') return;

        e.preventDefault();
        setSelectedElementId(id);
        selectedElementIdRef.current = id;
        setIsResizing(true);
        setResizeHandle(handle);
        dragStartPos.current = { x: e.clientX, y: e.clientY };

        const el = currentTemplate?.elements.find(e => e.id === id);
        if (el) {
            elementStartSnapshot.current = { ...el };
        }
    };

    const handleZoomIn = useCallback(() => setZoom(prev => Math.min(prev + 0.1, 3.0)), []);
    const handleZoomOut = useCallback(() => setZoom(prev => Math.max(prev - 0.1, 0.2)), []);
    const handleResetView = useCallback(() => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    }, []);

    const fitToScreen = useCallback(() => {
        if (!currentTemplate || !canvasRef.current) return;
        
        const container = canvasRef.current.parentElement;
        if (!container) return;
        
        const padding = 40;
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

    // Global mouse listeners for drag/pan/resize
    useEffect(() => {
        if (!isDragging && !isPanning && !isResizing) return;

        const handleGlobalMouseMove = (e: MouseEvent) => {
            if (!dragStartPos.current) return;

            const rawDx = e.clientX - dragStartPos.current.x;
            const rawDy = e.clientY - dragStartPos.current.y;
            
            const dx = rawDx / zoom;
            const dy = rawDy / zoom;

            dragStartPos.current = { x: e.clientX, y: e.clientY };

            if (isDragging) {
                const elId = selectedElementIdRef.current;
                if (!elId) return;
                setCurrentTemplate(prev => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        elements: prev.elements.map(el =>
                            el.id === elId
                                ? { ...el, x: el.x + dx, y: el.y + dy }
                                : el
                        )
                    };
                });
            }

            if (isPanning) {
                setPan(prev => ({
                    x: prev.x + rawDx,
                    y: prev.y + rawDy
                }));
            }

            if (isResizing && resizeHandle && elementStartSnapshot.current) {
                const elId = selectedElementIdRef.current;
                if (!elId) return;
                const snapshot = elementStartSnapshot.current;
                const rotation = snapshot.rotation || 0;
                const rad = (rotation * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);

                const localDx = dx * cos + dy * sin;
                const localDy = -dx * sin + dy * cos;

                let dW = 0;
                let dH = 0;
                let dCx = 0;
                let dCy = 0;

                if (resizeHandle.includes('e')) {
                    dW = localDx;
                    dCx = localDx / 2;
                }
                if (resizeHandle.includes('w')) {
                    dW = -localDx;
                    dCx = localDx / 2;
                }
                if (resizeHandle.includes('s')) {
                    dH = localDy;
                    dCy = localDy / 2;
                }
                if (resizeHandle.includes('n')) {
                    dH = -localDy;
                    dCy = localDy / 2;
                }

                const globalShiftX = dCx * cos - dCy * sin;
                const globalShiftY = dCx * sin + dCy * cos;

                setCurrentTemplate(prev => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        elements: prev.elements.map(el =>
                            el.id === elId
                                ? {
                                    ...el,
                                    width: Math.max(20, (el.width || 100) + dW),
                                    height: Math.max(20, (el.height || 50) + dH),
                                    x: el.x + globalShiftX,
                                    y: el.y + globalShiftY
                                }
                                : el
                        )
                    };
                });
            }
        };

        const handleGlobalMouseUp = () => {
            setIsDragging(false);
            setIsPanning(false);
            setIsResizing(false);
            setResizeHandle(null);
            dragStartPos.current = null;
            elementStartPos.current = null;
            elementStartSnapshot.current = null;
        };

        window.addEventListener('mousemove', handleGlobalMouseMove);
        window.addEventListener('mouseup', handleGlobalMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleGlobalMouseMove);
            window.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [isDragging, isPanning, isResizing, zoom, resizeHandle]);

    return (
        <div className="flex flex-col h-full overflow-hidden relative">
            <EditorToolbar
                templates={templates}
                selectedType={selectedType}
                currentTemplate={currentTemplate}
                onTypeChange={(type) => { setSelectedType(type); setCurrentTemplate(null); }}
                onTemplateSelect={(template) => setCurrentTemplate(template)}
                onCreateNew={handleCreateNew}
                onSave={handleSave}
                onDelete={handleDelete}
                onReset={handleResetTemplate}
                activeTool={tool}
                onToolChange={setTool}
            />

            <div className="flex-1 flex overflow-hidden">
                {currentTemplate ? (
                    <aside className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col overflow-y-auto z-10 shrink-0 shadow-lg">
                        <TemplateConfig
                            template={currentTemplate}
                            onChange={(updates) => setCurrentTemplate({ ...currentTemplate, ...updates } as Template | NewTemplate)}
                            disabled={currentTemplate.isBuiltIn}
                        />

                        <ElementPalette
                            type={selectedType}
                            addedElements={addedElementKeys}
                            onAddElement={addElement}
                        />

                        {selectedElement && (
                            <ElementPropertiesPanel
                                element={selectedElement}
                                groupName={groupName ?? undefined}
                                onUpdate={(updates) => updateElement(selectedElement.id, updates)}
                                onRemove={() => removeElement(selectedElement.id)}
                            />
                        )}
                    </aside>
                ) : (
                    <div className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex items-center justify-center p-8 text-center text-slate-400 text-sm shrink-0">
                        Selecciona o crea una plantilla para comenzar a editar.
                    </div>
                )}

                {currentTemplate ? (
                    <CanvasContainer
                        template={currentTemplate}
                        selectedElementId={selectedElementId}
                        activeTool={tool}
                        groupName={groupName ?? undefined}
                        showAltText={false}
                        zoom={zoom}
                        pan={pan}
                        isDragging={isDragging}
                        isPanning={isPanning}
                        canvasRef={canvasRef}
                        dragStartPosRef={dragStartPos}
                        onSelectElement={setSelectedElementId}
                        onMouseDownElement={handleMouseDownElement}
                        onHandleMouseDown={handleMouseDownHandle}
                        onIncreaseFontSize={(id) => updateElement(id, { fontSize: (currentTemplate.elements.find(el => el.id === id)?.fontSize ?? 20) + 2 })}
                        onDecreaseFontSize={(id) => updateElement(id, { fontSize: Math.max(8, (currentTemplate.elements.find(el => el.id === id)?.fontSize ?? 20) - 2) })}
                        onRemoveElement={removeElement}
                        onIsPanningChange={setIsPanning}
                        onZoomIn={handleZoomIn}
                        onZoomOut={handleZoomOut}
                        onResetView={handleResetView}
                        onFitToScreen={fitToScreen}
                    />
                ) : (
                    <div className="flex-1 bg-slate-100 dark:bg-[#0d131a] flex items-center justify-center text-slate-400">
                        Selecciona una plantilla
                    </div>
                )}
            </div>
        </div>
    );
};

export default Templates;