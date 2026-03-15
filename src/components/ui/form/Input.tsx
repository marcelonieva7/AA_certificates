'use client';

import { Input as BaseInput } from '@base-ui/react/input';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';



interface InputProps extends Omit<React.ComponentProps<typeof BaseInput>, 'size' | 'className'> {
  label?: string;
  description?: string;
  error?: string;
  name?: string;
  variant?: 'default' | 'filled' | 'outline';
  inputSize?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'default', inputSize = 'md', label, description, error, name, ...props }, ref) => {
    return (
      <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1.5', className)}>
        {label && (
          <Field.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </Field.Label>
        )}
        <BaseInput
          ref={ref}
          className={cn(
            'w-full rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100 dark:disabled:bg-slate-800',
            'bg-white dark:bg-[#131d26] border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white',
            'placeholder:text-slate-400 dark:placeholder:text-slate-500',
            variant === 'default' && 'bg-white dark:bg-[#131d26]',
            variant === 'filled' && 'bg-slate-100 dark:bg-slate-800 border-transparent',
            variant === 'outline' && 'bg-transparent border-2 border-slate-300 dark:border-slate-600',
            inputSize === 'sm' && 'h-9 px-3 text-sm',
            inputSize === 'md' && 'h-11 px-3 text-base',
            inputSize === 'lg' && 'h-12 px-4 text-lg',
            error && 'border-red-500 focus:ring-red-500/50'
          )}
          {...props}
        />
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

Input.displayName = 'Input';