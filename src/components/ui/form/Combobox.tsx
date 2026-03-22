'use client';

import { Combobox as BaseCombobox, type ComboboxRootProps } from '@base-ui/react/combobox';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<ComboboxRootProps<ComboboxOption, false>, 'className' | 'children'> {
  options: ComboboxOption[];
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  label?: string;
  description?: string;
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-3 text-base',
  lg: 'h-12 px-4 text-lg',
};

export const Combobox = forwardRef<HTMLDivElement, ComboboxProps>(
  ({ options, placeholder = 'Selecciona una opcion', className, size = 'md', error, label, description, ...props }, ref) => {
    return (
      <Field.Root ref={ref} name={props.name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </Field.Label>
        )}
        <BaseCombobox.Root items={options} {...props}>
          <div className="relative">
            <BaseCombobox.Input
              className={cn(
                'flex items-center w-full rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'bg-white dark:bg-[#131d26] border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white',
                'placeholder:text-slate-400 dark:placeholder:text-slate-500',
                sizeClasses[size],
                error && 'border-red-500 focus:ring-red-500/50',
                'pr-14'
              )}
              placeholder={placeholder}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
              <BaseCombobox.Clear
                className="h-6 w-6 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors rounded-sm hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </BaseCombobox.Clear>
              <BaseCombobox.Icon className="text-slate-400 pointer-events-none">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </BaseCombobox.Icon>
            </div>
          </div>
          <BaseCombobox.Portal>
            <BaseCombobox.Backdrop className="fixed inset-0 bg-black/20 dark:bg-black/40 z-40" />
            <BaseCombobox.Positioner sideOffset={4} className="z-50">
              <BaseCombobox.Popup
                className={cn(
                  'w-(--anchor-width) max-h-(--available-height)ded-lg shadow-lg bg-white dark:bg-[#1a2632] border border-slate-200 dark:border-slate-700',
                  'outline-none z-50',
                  'data-starting-style:opacity-0 data-ending-style:opacity-0 transition-opacity duration-150'
                )}
              >
                <BaseCombobox.Empty className="text-sm text-slate-500 text-center">
                  <span className='px-4 py-3 '>No se encontraron resultados</span>
                </BaseCombobox.Empty>
                <BaseCombobox.List className="max-h-60 overflow-y-auto py-1">
                  {(option: ComboboxOption) => {
                    return (
                      <BaseCombobox.Item
                        key={option.value}
                        value={option}
                        disabled={option.disabled}
                        className={cn(
                          'relative flex items-center w-full h-10 px-3 text-sm cursor-default select-none',
                          'text-slate-700 dark:text-slate-200',
                          'data-highlighted:bg-primary/10 data-highlighted:text-primary',
                          'data-disabled:opacity-50 data-disabled:pointer-events-none',
                          'data-selected:font-medium',
                          'outline-none'
                        )}
                      >
                        <span className="flex-1">{option.label}</span>
                        <BaseCombobox.ItemIndicator className="absolute right-2">
                          <span className="material-symbols-outlined text-[18px] text-primary">check</span>
                        </BaseCombobox.ItemIndicator>
                      </BaseCombobox.Item>
                    );
                  }}
                </BaseCombobox.List>
              </BaseCombobox.Popup>
            </BaseCombobox.Positioner>
          </BaseCombobox.Portal>
        </BaseCombobox.Root>
        {description && !error && (
          <Field.Description className="text-xs text-slate-500 dark:text-slate-400">
            {description}
          </Field.Description>
        )}
        {error && (
          <Field.Error className="text-xs text-red-500 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">error</span>
            {error}
          </Field.Error>
        )}
      </Field.Root>
    );
  }
);

Combobox.displayName = 'Combobox';