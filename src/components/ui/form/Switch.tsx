'use client';

import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { Field } from '@base-ui/react/field';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface SwitchProps extends Omit<React.ComponentProps<typeof BaseSwitch.Root>, 'className'> {
  label?: string;
  description?: string;
  error?: string;
  name?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  onCheckedChange?: (checked: boolean) => void;
}

const sizeClasses = {
  sm: { track: 'w-9 h-5', thumb: 'w-4 h-4', translate: 'translate-x-4' },
  md: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-5' },
  lg: { track: 'w-14 h-7', thumb: 'w-6 h-6', translate: 'translate-x-7' },
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, className, error, description, size = 'md', name, ...props }, ref) => {
    const sizes = sizeClasses[size];

    return (
      <Field.Root name={name} invalid={!!error} className={cn('flex flex-col gap-1', className)}>
        <Field.Label className="flex items-center gap-3 cursor-pointer">
          <BaseSwitch.Root
            ref={ref}
            className={cn(
              'relative rounded-full transition-colors',
              sizes.track,
              'bg-slate-200 dark:bg-slate-700',
              'data-[checked]:bg-primary',
              'focus:outline-none focus:ring-2 focus:ring-primary/50',
              error && 'ring-2 ring-red-500',
              props.disabled && 'opacity-50 cursor-not-allowed'
            )}
            {...props}
          >
            <BaseSwitch.Thumb
              className={cn(
                'rounded-full bg-white shadow-sm transition-transform',
                sizes.thumb,
                'absolute top-0.5 left-0.5',
                'data-[checked]:translate-x-4 data-[checked]:sm:translate-x-5 data-[checked]:lg:translate-x-7'
              )}
            />
          </BaseSwitch.Root>
          {label && (
            <span className="text-sm text-slate-700 dark:text-slate-200 select-none">
              {label}
              {props.required && <span className="text-red-500 ml-0.5">*</span>}
            </span>
          )}
        </Field.Label>
        {description && !error && (
          <Field.Description className="text-xs text-slate-500 dark:text-slate-400 ml-11">
            {description}
          </Field.Description>
        )}
        {error && (
          <Field.Error className="text-xs text-red-500 flex items-center gap-1 ml-11">
            <span className="material-symbols-outlined text-[14px]">error</span>
            {error}
          </Field.Error>
        )}
      </Field.Root>
    );
  }
);

Switch.displayName = 'Switch';