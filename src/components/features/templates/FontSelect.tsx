'use client';

import { Select as BaseSelect } from '@base-ui/react/select';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';

interface FontSelectProps {
  value: string;
  onChange: (fontFamily: string) => void;
  label?: string;
  className?: string;
}

const FONT_OPTIONS = [
  { label: 'Inter (Default)', value: "'Inter', sans-serif" },
  { label: 'Roboto', value: "'Roboto', sans-serif" },
  { label: 'Montserrat', value: "'Montserrat', sans-serif" },
  { label: 'Oswald', value: "'Oswald', sans-serif" },
  { label: 'Lora', value: "'Lora', serif" },
  { label: 'Merriweather', value: "'Merriweather', serif" },
  { label: 'Playfair Display', value: "'Playfair Display', serif" },
  { label: 'Great Vibes', value: "'Great Vibes', cursive" },
  { label: 'Dancing Script', value: "'Dancing Script', cursive" },
  { label: 'Pacifico', value: "'Pacifico', cursive" },
];

export function FontSelect({
  value,
  onChange,
  label = 'Fuente',
  className,
}: FontSelectProps) {
  const currentFont = FONT_OPTIONS.find(f => f.value === value);

  return (
    <Field.Root name="font" className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </Field.Label>
      )}
      <BaseSelect.Root value={value} onValueChange={(val) => onChange(val || value)} items={FONT_OPTIONS}>
        <BaseSelect.Trigger
          className={cn(
            'flex items-center justify-between w-full h-9 px-3 text-sm rounded-lg',
            'bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark',
            'text-slate-900 dark:text-white',
            'transition-colors focus:outline-hidden focus:ring-2 focus:ring-primary/50',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          <BaseSelect.Value placeholder="Seleccionar fuente">
            <span style={{ fontFamily: value }}>{currentFont?.label || value}</span>
          </BaseSelect.Value>
          <BaseSelect.Icon className="flex items-center text-slate-400">
            <span className="material-symbols-outlined text-[20px]">expand_more</span>
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Backdrop className="fixed inset-0 bg-black/20 dark:bg-black/40 z-40" />
          <BaseSelect.Positioner sideOffset={4} className="z-50">
            <BaseSelect.Popup
              className={cn(
                'min-w-[200px] w-auto py-1 z-50 rounded-lg shadow-lg outline-hidden',
                'bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark',
                'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 transition-opacity duration-150'
              )}
            >
              <BaseSelect.List className="max-h-[var(--available-height)] overflow-y-auto">
                {FONT_OPTIONS.map((option) => (
                  <BaseSelect.Item
                    key={option.value}
                    value={option.value}
                    className={cn(
                      'relative flex items-center h-10 px-3 text-sm cursor-default select-none outline-hidden',
                      'text-slate-700 dark:text-slate-200',
                      'data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary',
                      'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none'
                    )}
                  >
                    <BaseSelect.ItemText>
                      <span style={{ fontFamily: option.value }}>{option.label}</span>
                    </BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="absolute right-2">
                      <span className="material-symbols-outlined text-[18px] text-primary">check</span>
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </Field.Root>
  );
}

export default FontSelect;