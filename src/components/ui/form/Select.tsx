'use client';

import { Select as BaseSelect, type SelectRootProps } from '@base-ui/react/select';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectRootProps<string, false>, 'className' | 'children'> {
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: string;
  label?: string;
  description?: string;
  children?: React.ReactNode;
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-3 text-base',
  lg: 'h-12 px-4 text-lg',
};

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  ({ options, placeholder = 'Select an option', className, size = 'md', error, label, description, ...props }, ref) => {
    const trigger = (
      <BaseSelect.Trigger
        ref={ref}
        className={cn(
          'flex items-center justify-between w-full rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'bg-white dark:bg-[#131d26] border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white',
          'placeholder:text-slate-400 dark:placeholder:text-slate-500',
          sizeClasses[size],
          error && 'border-red-500 focus:ring-red-500/50'
        )}
      >
        <BaseSelect.Value placeholder={placeholder}>
        {({ value }) => {
          const selected = options.find((opt) => opt.value === value);
          return selected?.label ?? value ?? placeholder;
        }}
      </BaseSelect.Value>
        <BaseSelect.Icon className="text-slate-400">
          <span className="material-symbols-outlined text-[20px]">expand_more</span>
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
    );

    const popup = (
      <BaseSelect.Portal>
        <BaseSelect.Backdrop className="fixed inset-0 bg-black/20 dark:bg-black/40 z-40" />
        <BaseSelect.Positioner sideOffset={4} className="z-50">
          <BaseSelect.Popup
            className={cn(
              'w-[var(--anchor-width)] rounded-lg shadow-lg bg-white dark:bg-[#1a2632] border border-slate-200 dark:border-slate-700',
              'outline-none py-1 z-50',
              'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 transition-opacity duration-150'
            )}
          >
            <BaseSelect.List className="max-h-[var(--available-height)] overflow-y-auto">
              {options.map((option: SelectOption) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'relative flex items-center h-10 px-3 text-sm cursor-default select-none',
                    'text-slate-700 dark:text-slate-200',
                    'data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary',
                    'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
                    'outline-none'
                  )}
                >
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className="absolute right-2">
                    <span className="material-symbols-outlined text-[18px] text-primary">check</span>
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    );

    return (
      <Field.Root name={props.name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </Field.Label>
        )}
        <BaseSelect.Root {...props}>
          {trigger}
          {popup}
        </BaseSelect.Root>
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

Select.displayName = 'Select';