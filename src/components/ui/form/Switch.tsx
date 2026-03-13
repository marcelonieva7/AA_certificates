'use client';

import { cn } from '@/lib/utils';
import { forwardRef, useId } from 'react';

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  className?: string;
  error?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: { track: 'w-9 h-5', thumb: 'w-4 h-4', translate: 'translate-x-4' },
  md: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-5' },
  lg: { track: 'w-14 h-7', thumb: 'w-6 h-6', translate: 'translate-x-7' },
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, className, error, size = 'md', checked, ...props }, ref) => {
    const id = useId();
    const sizes = sizeClasses[size];

    return (
      <label htmlFor={id} className={cn('flex items-center gap-3 cursor-pointer', className)}>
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
              'rounded-full transition-colors',
              sizes.track,
              'bg-slate-200 dark:bg-slate-700',
              'peer-checked:bg-primary',
              'peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50',
              error && 'ring-2 ring-red-500',
              props.disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <div
              className={cn(
                'rounded-full bg-white shadow-sm transition-transform',
                sizes.thumb,
                'absolute top-0.5 left-0.5',
                checked && sizes.translate
              )}
            />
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

Switch.displayName = 'Switch';