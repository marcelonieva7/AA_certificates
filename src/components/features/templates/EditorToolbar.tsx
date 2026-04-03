'use client';

import { useState, useCallback } from 'react';
import { SegmentedControl } from '@/components/ui/navigation/SegmentedControl';
import { Select } from '@/components/ui/form/Select';
import type { Template, NewTemplate } from '@/types';

interface EditorToolbarProps {
  templates: Template[];
  selectedType: 'certificate' | 'flyer';
  currentTemplate: Template | NewTemplate | null;
  onTypeChange: (type: 'certificate' | 'flyer') => void;
  onTemplateSelect: (template: Template | null) => void;
  onCreateNew: () => void;
  onSave: () => void;
  onDelete: () => void;
  onReset: () => void;
  activeTool: 'select' | 'hand';
  onToolChange: (tool: 'select' | 'hand') => void;
}

const TYPE_OPTIONS = [
  { value: 'certificate', label: 'Certificados' },
  { value: 'flyer', label: 'Volantes' },
];

export function EditorToolbar({
  templates,
  selectedType,
  currentTemplate,
  onTypeChange,
  onTemplateSelect,
  onCreateNew,
  onSave,
  onDelete,
  onReset,
  activeTool,
  onToolChange,
}: EditorToolbarProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  const filteredTemplates = templates.filter(t => t.type === selectedType);

  const handleTemplateChange = useCallback((value: string | null) => {
    setSelectedTemplateId(value || '');
    const template = templates.find(t => t.id === Number(value));
    onTemplateSelect(template || null);
  }, [templates, onTemplateSelect]);

  const handleTypeChange = useCallback((newType: 'certificate' | 'flyer') => {
    onTypeChange(newType);
    setSelectedTemplateId('');
    onTemplateSelect(null);
  }, [onTypeChange, onTemplateSelect]);

  return (
    <div className="bg-white dark:bg-slate-900 px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0 z-20 shadow-sm relative">
      <div className="flex items-center gap-4">
        <SegmentedControl
          options={TYPE_OPTIONS}
          value={selectedType}
          onValueChange={(val) => handleTypeChange(val as 'certificate' | 'flyer')}
          size="sm"
        />
        <Select
          options={filteredTemplates.map(t => ({ value: String(t.id), label: t.name }))}
          placeholder="Seleccionar Plantilla..."
          value={selectedTemplateId}
          onValueChange={handleTemplateChange}
          className="w-48"
          size="sm"
        />
        <button 
          onClick={onCreateNew} 
          className="text-primary text-sm font-medium hover:underline"
        >
          + Crear Nueva
        </button>
      </div>

      {currentTemplate && (
        <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 gap-1 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => onToolChange('select')}
            className={`p-1.5 rounded-md transition-all ${activeTool === 'select' ? 'bg-white dark:bg-slate-600 shadow text-primary' : 'text-slate-500 hover:text-slate-700'}`}
            title="Herramienta Selección (V)"
          >
            <span className="material-symbols-outlined text-[20px]">near_me</span>
          </button>
          <button
            onClick={() => onToolChange('hand')}
            className={`p-1.5 rounded-md transition-all ${activeTool === 'hand' ? 'bg-white dark:bg-slate-600 shadow text-primary' : 'text-slate-500 hover:text-slate-700'}`}
            title="Herramienta Mano (Espacio)"
          >
            <span className="material-symbols-outlined text-[20px]">hand_gesture</span>
          </button>
        </div>
      )}

      {currentTemplate && (
        <div className="flex gap-2">
          {currentTemplate.isBuiltIn ? (
            <button 
              onClick={onReset} 
              className="text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Reset
            </button>
          ) : (
            <button 
              onClick={onDelete} 
              className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Eliminar
            </button>
          )}
          <button 
            onClick={onSave} 
            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">save</span> Guardar
          </button>
        </div>
      )}
    </div>
  );
}

export default EditorToolbar;