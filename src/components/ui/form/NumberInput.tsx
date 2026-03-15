'use client';

import { NumberField } from '@base-ui/react/number-field';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface NumberInputProps extends Omit<React.ComponentProps<typeof NumberField.Root>, 'className'> {
  label?: string;
  description?: string;
  error?: string;
  name?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: { container: 'h-9 text-sm', button: 'w-8 h-9 text-sm', input: 'h-9 px-3 text-sm' },
  md: { container: 'h-11 text-base', button: 'w-10 h-11 text-base', input: 'h-11 px-3 text-base' },
  lg: { container: 'h-12 text-lg', button: 'w-12 h-12 text-lg', input: 'h-12 px-4 text-lg' },
};

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, size = 'md', label, description, error, name, min, max, step = 1, ...props }, ref) => {
    const sizes = sizeClasses[size];

    return (
      <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </Field.Label>
        )}
        <NumberField.Root min={min} max={max} step={step} {...props}>
          <NumberField.Group className={cn('flex items-center gap-0', sizes.container)}>
            <NumberField.Decrement
              className={cn(
                'flex items-center justify-center rounded-l-lg border border-r-0 border-slate-300 dark:border-slate-600',
                'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700',
                'focus:outline-none focus:ring-2 focus:ring-primary/50',
                'transition-colors',
                sizes.button
              )}
            >
              <span className="material-symbols-outlined text-[18px]">remove</span>
            </NumberField.Decrement>
            <NumberField.Input
              ref={ref}
              className={cn(
                'w-full rounded-none transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'bg-white dark:bg-[#131d26] border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white',
                'text-center [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
                sizes.input,
                error && 'border-red-500 focus:ring-red-500/50'
              )}
            />
            <NumberField.Increment
              className={cn(
                'flex items-center justify-center rounded-r-lg border border-l-0 border-slate-300 dark:border-slate-600',
                'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700',
                'focus:outline-none focus:ring-2 focus:ring-primary/50',
                'transition-colors',
                sizes.button
              )}
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
            </NumberField.Increment>
          </NumberField.Group>
        </NumberField.Root>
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

NumberInput.displayName = 'NumberInput';