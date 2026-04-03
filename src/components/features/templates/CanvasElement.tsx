'use client';

import { useCallback } from 'react';
import type { TemplateElement } from '@/types';

interface CanvasElementProps {
  element: TemplateElement;
  isSelected: boolean;
  activeTool: 'select' | 'hand';
  groupName?: string;
  showAltText: boolean;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
}

export function CanvasElement({
  element,
  isSelected,
  activeTool,
  groupName,
  showAltText,
  onMouseDown,
}: CanvasElementProps) {
  const isHandTool = activeTool === 'hand';
  
  const getElementContent = useCallback((el: TemplateElement): string => {
    if (el.altContent && showAltText) return el.altContent;
    if (el.key === 'groupName') return groupName ?? 'Grupo';
    if (el.key === 'month') {
      const now = new Date();
      return now.toLocaleDateString('es-ES', { month: 'long' });
    }
    if (el.key === 'year') {
      return String(new Date().getFullYear());
    }
    return el.content ?? '';
  }, [groupName, showAltText]);

  return (
    <div
      onMouseDown={(e) => onMouseDown(e, element.id)}
      className={activeTool === 'select' ? 'hover:outline-1 hover:outline-dashed hover:outline-slate-400' : ''}
      style={{
        position: 'absolute',
        top: `${element.y}px`,
        left: `${element.x}px`,
        transform: `translate(-50%, -50%) rotate(${element.rotation || 0}deg)`,
        width: element.width ? `${element.width}px` : 'auto',
        height: element.height ? `${element.height}px` : 'auto',
        cursor: isHandTool ? 'grabbing' : 'grab',
        zIndex: isSelected ? 20 : 10,
        pointerEvents: 'auto',
      }}
    >
      {element.type === 'list' ? (
        <div style={{
          fontSize: `${element.fontSize}px`,
          color: element.color,
          fontWeight: element.fontWeight,
          fontFamily: element.fontFamily || "'Inter', sans-serif",
          width: '100%',
          height: '100%',
          overflow: 'hidden',
        }}>
          <div style={{ justifyContent: element.align }} className="flex items-center gap-4 mb-1">
            <span className="font-bold">Demo Name</span>
            <span className="font-bold">15/05/2022</span>
          </div>
        </div>
      ) : (
        <span style={{
          fontSize: `${element.fontSize}px`,
          color: element.color,
          fontFamily: element.fontFamily || "'Inter', sans-serif",
          textAlign: element.align,
          fontWeight: element.fontWeight,
          display: 'block',
          width: '100%',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}>
          {getElementContent(element).toUpperCase()}
        </span>
      )}
    </div>
  );
}

export default CanvasElement;