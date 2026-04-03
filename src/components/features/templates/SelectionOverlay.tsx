'use client';

import { createPortal } from 'react-dom';
import { ElementHandle } from './ElementHandle';
import type { TemplateElement } from '@/types';

interface SelectionOverlayProps {
  element: TemplateElement;
  zoom: number;
  pan: { x: number; y: number };
  canvasDivRect: { left: number; top: number; width: number; height: number } | null;
  templateWidth: number;
  templateHeight: number;
  onIncreaseFontSize: (id: string) => void;
  onDecreaseFontSize: (id: string) => void;
  onRemoveElement: (id: string) => void;
  onHandleMouseDown: (e: React.MouseEvent, handle: string, id: string) => void;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
}

const HANDLE_POSITIONS = ['nw', 'ne', 'sw', 'se', 'w', 'e', 'n', 's'] as const;

export function SelectionOverlay({
  element,
  zoom,
  pan,
  canvasDivRect,
  templateWidth,
  templateHeight,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onRemoveElement,
  onHandleMouseDown,
  onMouseDown,
}: SelectionOverlayProps) {
  if (!canvasDivRect) return null;

  const centerX = canvasDivRect.left + canvasDivRect.width / 2 + pan.x;
  const centerY = canvasDivRect.top + canvasDivRect.height / 2 + pan.y;

  const screenX = centerX + (element.x - templateWidth / 2) * zoom;
  const screenY = centerY + (element.y - templateHeight / 2) * zoom;
  const elementW = (element.width || 100) * zoom;
  const elementH = (element.height || 50) * zoom;

  return createPortal(
    <div
      className="pointer-events-none"
      style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 9999 }}
    >
      <div
        className="absolute pointer-events-auto"
        onMouseDown={(e) => onMouseDown(e, element.id)}
        style={{
          position: 'absolute',
          top: screenY,
          left: screenX,
          width: elementW,
          height: elementH,
          transform: `translate(-50%, -50%) rotate(${element.rotation || 0}deg)`,
          outline: '2px solid hsl(220, 90%, 56%)',
          backgroundColor: 'hsla(220, 90%, 56%, 0.05)',
        }}
      >
        {HANDLE_POSITIONS.map((pos) => (
          <ElementHandle
            key={pos}
            position={pos}
            onMouseDown={(e) => onHandleMouseDown(e, pos, element.id)}
          />
        ))}

        <div
          className="absolute -top-14 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 shadow-xl rounded-xl flex items-center p-1 gap-2 z-50 border border-slate-200 dark:border-slate-600 pointer-events-auto cursor-default"
          style={{ transform: `translateX(-50%) rotate(-${element.rotation || 0}deg)` }}
        >
          <button
            className="size-9 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-colors"
            onClick={(e) => { e.stopPropagation(); onDecreaseFontSize(element.id); }}
            title="Reducir texto"
          >
            <span className="material-symbols-outlined text-[22px]">remove</span>
          </button>
          <span className="text-sm font-bold w-8 text-center text-slate-700 dark:text-slate-200 select-none">{element.fontSize}</span>
          <button
            className="size-9 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-colors"
            onClick={(e) => { e.stopPropagation(); onIncreaseFontSize(element.id); }}
            title="Aumentar texto"
          >
            <span className="material-symbols-outlined text-[22px]">add</span>
          </button>
          <div className="w-px h-5 bg-slate-300 dark:bg-slate-600 mx-1"></div>
          <button
            className="size-9 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg text-red-500 transition-colors"
            onClick={(e) => { e.stopPropagation(); onRemoveElement(element.id); }}
            title="Eliminar elemento"
          >
            <span className="material-symbols-outlined text-[22px]">delete</span>
          </button>
        </div>

        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-0.5 rounded pointer-events-none whitespace-nowrap"
          style={{ transform: `translateX(-50%) rotate(-${element.rotation || 0}deg)` }}
        >
          {Math.round(element.width || 0)} x {Math.round(element.height || 0)}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default SelectionOverlay;