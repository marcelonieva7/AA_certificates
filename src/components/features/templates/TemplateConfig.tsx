'use client';

import { Input } from '@/components/ui/form/Input';
import { NumberInput } from '@/components/ui/form/NumberInput';
import { ImageUploader } from './ImageUploader';
import type { Template, NewTemplate } from '@/types';

interface TemplateConfigProps {
  template: Template | NewTemplate;
  onChange: (updates: Partial<Template | NewTemplate>) => void;
  disabled?: boolean;
}

const DEFAULT_WIDTH = 500;
const DEFAULT_HEIGHT = 700;

export function TemplateConfig({
  template,
  onChange,
  disabled = false,
}: TemplateConfigProps) {
  return (
    <div className="p-5 border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-3 text-slate-900 dark:text-white font-bold">
        <span className="material-symbols-outlined text-primary">settings_applications</span>
        Configuración General
      </div>

      <div className="space-y-4">
        <Input
          label="Nombre Plantilla"
          value={template.name}
          onChange={(e) => onChange({ name: e.target.value })}
          disabled={disabled}
          inputSize="sm"
        />

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Dimensiones (px)</label>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Ancho"
              value={template.width || DEFAULT_WIDTH}
              onValueChange={(value) => onChange({ width: value ?? undefined })}
              disabled={disabled}
              size="sm"
              min={1}
            />
            <NumberInput
              label="Alto"
              value={template.height || DEFAULT_HEIGHT}
              onValueChange={(value) => onChange({ height: value ?? undefined })}
              disabled={disabled}
              size="sm"
              min={1}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Fondo</label>
          <ImageUploader
            src={template.backgroundUrl}
            onChange={(file, objectUrl) => {
              const img = new Image();
              img.onload = () => {
                onChange({
                  backgroundUrl: objectUrl,
                  backgroundBlob: file,
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                });
              };
              img.src = objectUrl;
            }}
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}

export default TemplateConfig;