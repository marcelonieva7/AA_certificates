'use client';

import { cn } from '@/lib/utils';
import { forwardRef, useId } from 'react';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  className?: string;
  error?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className, error, checked, ...props }, ref) => {
    const id = useId();

    return (
      <label htmlFor={id} className={cn('flex items-center gap-2 cursor-pointer', className)}>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            checked={checked}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              'w-5 h-5 rounded border-2 transition-colors flex items-center justify-center',
              'peer-checked:bg-primary peer-checked:border-primary',
              'bg-transparent border-slate-300 dark:border-slate-600',
              'peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50',
              'peer-checked:bg-white dark:peer-checked:bg-[#131d26]',
              error && 'border-red-500',
              props.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <span className={cn(
              "material-symbols-outlined text-[16px] text-white",
              checked ? "opacity-100" : "opacity-0"
            )}>
              check
            </span>
          </div>
        </div>
        {label && (
          <span className="text-sm text-slate-700 dark:text-slate-200 select-none">
            {label}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';