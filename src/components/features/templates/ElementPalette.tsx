'use client';

import { cn } from '@/lib/utils';
import type { ElementKey, ElementVariable } from '@/types';

interface AddElementOptions {
  label: string;
  key: ElementKey;
  content?: string;
  altContent?: string;
  variable?: ElementVariable;
  type?: 'text' | 'list';
}

interface ElementPaletteProps {
  type: 'certificate' | 'flyer';
  addedElements: ElementKey[];
  onAddElement: (options: AddElementOptions) => void;
}

const CERTIFICATE_ELEMENTS: AddElementOptions[] = [
  { label: 'Nombre', key: 'memberName', content: 'Se presenta a {NOMBRE}', variable: '{NOMBRE}' },
  { label: 'Fecha', key: 'date', variable: '{00/00/0000}', content: 'Fecha de emision: {00/00/0000}' },
  { label: 'Años', key: 'yearsText', variable: '{00}', content: 'En celebracion de {00} años', altContent: 'en reconocimiento por la celebracion de\nun nuevo año de sobriedad' },
  { label: 'Frase', key: 'phrase', content: 'tu esfuerzo es ...' },
  { label: 'Grupo', key: 'groupName' },
];

const FLYER_ELEMENTS: AddElementOptions[] = [
  { label: 'Grupo', key: 'groupName' },
  { label: 'Mes', key: 'month' },
  { label: 'Año', key: 'year' },
  { label: 'Lista Aniversarios', key: 'anniversaryList', type: 'list' },
];

export function ElementPalette({
  type,
  addedElements,
  onAddElement,
}: ElementPaletteProps) {
  const elements = type === 'certificate' ? CERTIFICATE_ELEMENTS : FLYER_ELEMENTS;

  const isElementAdded = (key: string) => addedElements.includes(key as ElementKey);

  const freeTextElement: AddElementOptions = {
    label: 'Texto Fijo',
    key: 'freeText',
    content: 'Texto libre',
  };

  return (
    <div className="p-5 border-b border-slate-200 dark:border-slate-800">
      <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider flex items-center gap-2">
        <span className="material-symbols-outlined text-[16px]">add_circle</span>
        Añadir Elementos
      </h4>
      <div className="grid grid-cols-2 gap-2">
        {elements.map((element) => (
          <button
            key={element.key}
            disabled={isElementAdded(element.key)}
            onClick={() => onAddElement(element)}
            className={cn(
              'p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium',
              'hover:border-primary hover:text-primary transition-colors',
              'disabled:opacity-50 disabled:hover:border-slate-200 disabled:cursor-not-allowed'
            )}
          >
            {element.label}
          </button>
        ))}
        <button
          onClick={() => onAddElement(freeTextElement)}
          className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:border-primary hover:text-primary transition-colors col-span-2 border-dashed text-slate-400"
        >
          Texto Libre
        </button>
      </div>
    </div>
  );
}

export default ElementPalette;