'use client';

import { cn } from '@/lib/utils';
import { forwardRef, useId } from 'react';

interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface RadioGroupProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange'> {
  options: RadioOption[];
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  error?: boolean;
  className?: string;
  direction?: 'horizontal' | 'vertical';
}

export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  ({ options, name, value, defaultValue, onValueChange, label, error, className, direction = 'vertical', ...props }, ref) => {
    const id = useId();
    const groupName = name || id;

    return (
      <fieldset
        ref={ref}
        className={cn('space-y-2', className)}
        {...props}
      >
        {label && (
          <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
          </legend>
        )}
        <div
          className={cn(
            'flex gap-4',
            direction === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'
          )}
        >
          {options.map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex items-center gap-2 cursor-pointer',
                option.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div className="relative">
                <input
                  type="radio"
                  name={groupName}
                  value={option.value}
                  checked={value === option.value}
                  defaultChecked={defaultValue === option.value}
                  onChange={(e) => onValueChange?.(e.target.value)}
                  disabled={option.disabled}
                  className="peer sr-only"
                />
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 transition-colors flex items-center justify-center',
                    'border-slate-300 dark:border-slate-600',
                    'peer-checked:border-primary',
                    'peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50',
                    error && 'border-red-500'
                  )}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                </div>
              </div>
              <span className="text-sm text-slate-700 dark:text-slate-200 select-none">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
);

RadioGroup.displayName = 'RadioGroup';