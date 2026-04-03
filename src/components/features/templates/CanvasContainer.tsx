'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Img from '@/components/UI/Img';
import { CanvasElement } from './CanvasElement';
import { SelectionOverlay } from './SelectionOverlay';
import type { Template, NewTemplate } from '@/types';

interface CanvasContainerProps {
  template: Template | NewTemplate;
  selectedElementId: string | null;
  activeTool: 'select' | 'hand';
  groupName?: string;
  showAltText: boolean;
  zoom: number;
  pan: { x: number; y: number };
  isDragging: boolean;
  isPanning: boolean;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  dragStartPosRef: React.MutableRefObject<{ x: number; y: number } | null>;
  onSelectElement: (id: string | null) => void;
  onMouseDownElement: (e: React.MouseEvent, id: string) => void;
  onHandleMouseDown: (e: React.MouseEvent, handle: string, id: string) => void;
  onIncreaseFontSize: (id: string) => void;
  onDecreaseFontSize: (id: string) => void;
  onRemoveElement: (id: string) => void;
  onIsPanningChange: (isPanning: boolean) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onFitToScreen: () => void;
}

const DEFAULT_WIDTH = 500;
const DEFAULT_HEIGHT = 700;

export function CanvasContainer({
  template,
  selectedElementId,
  activeTool,
  groupName,
  showAltText,
  zoom,
  pan,
  isDragging,
  isPanning,
  canvasRef,
  dragStartPosRef,
  onSelectElement,
  onMouseDownElement,
  onHandleMouseDown,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onRemoveElement,
  onIsPanningChange,
  onZoomIn,
  onZoomOut,
  onResetView,
  onFitToScreen,
}: CanvasContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasDivRect, setCanvasDivRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const updateRect = useCallback(() => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setCanvasDivRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
    }
  }, [canvasRef]);

  useEffect(() => {
    updateRect();
    const interval = setInterval(updateRect, 100);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [updateRect]);

  const templateId = 'id' in template ? template.id : 'new';

  useEffect(() => {
    if (template && containerRef.current) {
      onFitToScreen();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);

  const handleMouseDownContainer = (e: React.MouseEvent) => {
    if (activeTool === 'hand' || e.button === 1) {
      onIsPanningChange(true);
      dragStartPosRef.current = { x: e.clientX, y: e.clientY };
      onSelectElement(null);
    } else {
      if (e.target === e.currentTarget) {
        onSelectElement(null);
      }
    }
  };

  const getCursor = () => {
    if (isPanning) return 'grabbing';
    if (activeTool === 'hand') return 'grab';
    if (isDragging) return 'grabbing';
    return 'default';
  };

  return (
    <div
      className="flex-1 bg-slate-100 dark:bg-[#0d131a] relative overflow-hidden canvas-grid z-0 select-none"
      style={{ cursor: getCursor() }}
      onMouseDown={handleMouseDownContainer}
      ref={containerRef}
    >
      <div
        className="absolute bg-white shadow-2xl overflow-hidden origin-center will-change-transform"
        style={{
          top: '50%',
          left: '50%',
          width: `${template.width || DEFAULT_WIDTH}px`,
          height: `${template.height || DEFAULT_HEIGHT}px`,
          transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
          transition: isPanning ? 'none' : 'transform 0.1s ease-out'
        }}
        ref={canvasRef}
      >
        <Img
          alt="Background"
          imgClassName="object-cover select-none pointer-events-none"
          aspectRatio={String((template.width ?? 1) / (template.height ?? 1))}
          src={template.backgroundUrl}
        />

        {template.elements.map(el => (
          <CanvasElement
            key={el.id}
            element={el}
            isSelected={selectedElementId === el.id}
            activeTool={activeTool}
            groupName={groupName}
            showAltText={showAltText}
            onMouseDown={onMouseDownElement}
          />
        ))}
      </div>

      {selectedElementId && template.elements.find(el => el.id === selectedElementId) && (
        <SelectionOverlay
          element={template.elements.find(el => el.id === selectedElementId)!}
          zoom={zoom}
          pan={pan}
          canvasDivRect={canvasDivRect}
          templateWidth={template.width || DEFAULT_WIDTH}
          templateHeight={template.height || DEFAULT_HEIGHT}
          onIncreaseFontSize={onIncreaseFontSize}
          onDecreaseFontSize={onDecreaseFontSize}
          onRemoveElement={onRemoveElement}
          onHandleMouseDown={onHandleMouseDown}
          onMouseDown={onMouseDownElement}
        />
      )}

      <div className="absolute bottom-6 right-6 flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1.5 rounded-full shadow-xl border border-slate-200 dark:border-slate-700 z-50">
        <button onClick={onZoomOut} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
          <span className="material-symbols-outlined text-[18px]">remove</span>
        </button>
        <span className="text-xs font-bold w-10 text-center text-slate-700 dark:text-slate-300 select-none">{Math.round(zoom * 100)}%</span>
        <button onClick={onZoomIn} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">
          <span className="material-symbols-outlined text-[18px]">add</span>
        </button>
        <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
        <button onClick={onResetView} className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors" title="Restablecer Vista">
          <span className="material-symbols-outlined text-[18px]">fullscreen</span>
        </button>
        <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
        <button
          onClick={onFitToScreen}
          className="size-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
          title="Ajustar a Pantalla"
        >
          <span className="material-symbols-outlined text-[18px]">center_focus_strong</span>
        </button>
      </div>
    </div>
  );
}

export default CanvasContainer;