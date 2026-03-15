'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface CheckboxProps extends Omit<React.ComponentProps<typeof BaseCheckbox.Root>, 'className'> {
  label?: string;
  description?: string;
  error?: string;
  name?: string;
  className?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className, error, description, name, ...props }, ref) => {
    return (
      <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1', className)}>
        <Field.Label className="flex items-center gap-2 cursor-pointer">
          <BaseCheckbox.Root
            ref={ref}
            className={cn(
              'w-5 h-5 rounded border-2 transition-colors flex items-center justify-center',
              'bg-transparent border-slate-300 dark:border-slate-600',
              'data-[checked]:bg-primary data-[checked]:border-primary',
              'focus:outline-none focus:ring-2 focus:ring-primary/50',
              'data-[checked]:bg-white dark:data-[checked]:bg-[#131d26]',
              error && 'border-red-500',
              props.disabled && 'opacity-50 cursor-not-allowed'
            )}
            {...props}
          >
            <BaseCheckbox.Indicator className="text-white dark:text-white">
              <span className="material-symbols-outlined text-[16px]">check</span>
            </BaseCheckbox.Indicator>
          </BaseCheckbox.Root>
          {label && (
            <span className="text-sm text-slate-700 dark:text-slate-200 select-none">
              {label}
              {props.required && <span className="text-red-500 ml-0.5">*</span>}
            </span>
          )}
        </Field.Label>
        {description && !error && (
          <Field.Description className="text-xs text-slate-500 dark:text-slate-400 ml-7">
            {description}
          </Field.Description>
        )}
        {error && (
          <Field.Error className="text-xs text-red-500 flex items-center gap-1 ml-7">
            <span className="material-symbols-outlined text-[14px]">error</span>
            {error}
          </Field.Error>
        )}
      </Field.Root>
    );
  }
);

Checkbox.displayName = 'Checkbox';