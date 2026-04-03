'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/form/Textarea';
import { NumberInput } from '@/components/ui/form/NumberInput';
import { ColorPicker } from '@/components/ui/overlay/ColorPicker';
import { FontSelect } from './FontSelect';
import { AlignmentControls } from './AlignmentControls';
import type { TemplateElement } from '@/types';

interface ElementPropertiesPanelProps {
  element: TemplateElement;
  groupName?: string;
  onUpdate: (updates: Partial<TemplateElement>) => void;
  onRemove: () => void;
}

export function ElementPropertiesPanel({
  element,
  groupName,
  onUpdate,
  onRemove,
}: ElementPropertiesPanelProps) {
  const [showAltText, setShowAltText] = useState(false);
  const isGroup = element.key === 'groupName';

  const handleContentChange = (value: string) => {
    onUpdate({ content: value });
  };

  const handleAltContentChange = (value: string) => {
    onUpdate({ altContent: value });
  };

  return (
    <div className="flex-1 p-5 bg-slate-50/50 dark:bg-slate-800/30 overflow-y-auto min-h-min">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xs font-bold text-primary mb-0 uppercase tracking-wider flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]">tune</span>
          Propiedades
        </h4>
        <button 
          onClick={onRemove} 
          className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
          title="Eliminar"
        >
          <span className="material-symbols-outlined text-[18px]">delete</span>
        </button>
      </div>

      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase">Elemento</span>
          <div className="w-full h-10 bg-white dark:bg-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary transition-all">
            {element.label}
          </div>
        </div>

        {(!!element.content || isGroup) && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase">Contenido</label>
            {!!element.altContent && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-400" htmlFor="showAlt">Ver texto Principal</label>
                <input 
                  type="radio" 
                  checked={!showAltText} 
                  onChange={() => setShowAltText(false)} 
                  id="showAlt"
                />
              </div>
            )}
            {!!element.variable && <p className="text-xs mt-2 font-bold text-slate-400">Variable: {element.variable}</p>}
            <Textarea
              value={isGroup ? groupName : element.content}
              onChange={(e) => !isGroup && handleContentChange(e.target.value)}
              readOnly={isGroup}
              placeholder="Texto del elemento"
              className="field-sizing-content"
              onFocus={() => {}}
            />
          </div>
        )}

        {!!element.altContent && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase">Texto Alternativo (sin año)</label>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-400" htmlFor="showAlt2">Ver texto Alternativo</label>
              <input 
                type="radio" 
                checked={showAltText} 
                onChange={() => setShowAltText(true)} 
                id="showAlt2"
              />
            </div>
            <Textarea
              value={element.altContent}
              onChange={(e) => handleAltContentChange(e.target.value)}
              placeholder="Texto alternativo del elemento"
              className="field-sizing-content"
              onFocus={() => {}}
            />
          </div>
        )}

        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase">Tipografía</label>

          <FontSelect
            value={element.fontFamily || "'Inter', sans-serif"}
            onChange={(fontFamily) => onUpdate({ fontFamily })}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Tamaño (px)"
              value={element.fontSize}
              onValueChange={(value) => onUpdate({ fontSize: value ?? 20 })}
              min={1}
              max={200}
              size="sm"
            />
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Color</label>
              <ColorPicker
                value={element.color ?? '#000000'}
                onChange={(color) => onUpdate({ color })}
              />
            </div>
          </div>

          <AlignmentControls
            align={element.align || 'center'}
            fontWeight={element.fontWeight || 'normal'}
            onAlignChange={(align) => onUpdate({ align })}
            onFontWeightChange={(fontWeight) => onUpdate({ fontWeight })}
          />
        </div>

        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase">Geometría</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Posición X</span></label>
              <input
                type="number"
                className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2"
                value={Math.round(element.x)}
                disabled
              />
            </div>
            <div>
              <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Posición Y</span></label>
              <input
                type="number"
                className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2"
                value={Math.round(element.y)}
                disabled
              />
            </div>
            <div>
              <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Ancho (W)</span></label>
              <input
                type="number"
                className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 focus:ring-primary focus:border-primary"
                value={Math.round(element.width || 0)}
                onChange={(e) => onUpdate({ width: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Alto (H)</span></label>
              <input
                type="number"
                className="w-full h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 focus:ring-primary focus:border-primary"
                value={Math.round(element.height || 0)}
                onChange={(e) => onUpdate({ height: Number(e.target.value) })}
              />
            </div>
            <div className="col-span-2">
              <label className="flex justify-between text-[10px] text-slate-500 mb-1"><span>Rotación (°)</span></label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0" max="360" step="1"
                  className="flex-1 accent-primary h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  value={element.rotation || 0}
                  onChange={(e) => onUpdate({ rotation: Number(e.target.value) })}
                />
                <input
                  type="number"
                  className="w-14 h-9 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 focus:ring-primary focus:border-primary text-center"
                  value={element.rotation || 0}
                  onChange={(e) => onUpdate({ rotation: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ElementPropertiesPanel;