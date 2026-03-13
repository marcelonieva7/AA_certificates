'use client';

import { cn } from '@/lib/utils';
import { forwardRef, useId, useState } from 'react';

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  error?: boolean;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  value?: number;
  onValueChange?: (value: number | undefined) => void;
}

const sizeClasses = {
  sm: { container: 'h-9 text-sm', button: 'w-8 h-9 text-sm', input: 'h-9 px-3 text-sm' },
  md: { container: 'h-11 text-base', button: 'w-10 h-11 text-base', input: 'h-11 px-3 text-base' },
  lg: { container: 'h-12 text-lg', button: 'w-12 h-12 text-lg', input: 'h-12 px-4 text-lg' },
};

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, size = 'md', error, min, max, step = 1, defaultValue, value: controlledValue, onValueChange, onChange, ...props }, ref) => {
    const [internalValue, setInternalValue] = useState(defaultValue ?? 0);
    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? controlledValue : internalValue;
    const id = useId();
    const sizes = sizeClasses[size];

    const handleIncrement = () => {
      const newValue = Math.min((currentValue ?? 0) + step, max ?? Infinity);
      if (!isControlled) setInternalValue(newValue);
      onValueChange?.(newValue);
    };

    const handleDecrement = () => {
      const newValue = Math.max((currentValue ?? 0) - step, min ?? -Infinity);
      if (!isControlled) setInternalValue(newValue);
      onValueChange?.(newValue);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      if (val === '') {
        if (!isControlled) setInternalValue(0);
        onValueChange?.(undefined);
        onChange?.(e);
        return;
      }
      const numVal = parseFloat(val);
      if (!isNaN(numVal)) {
        const clampedVal = Math.max(min ?? -Infinity, Math.min(max ?? Infinity, numVal));
        if (!isControlled) setInternalValue(clampedVal);
        onValueChange?.(clampedVal);
      }
      onChange?.(e);
    };

    return (
      <div className={cn('flex items-center gap-0', sizes.container, className)}>
        <button
          type="button"
          onClick={handleDecrement}
          className={cn(
            'flex items-center justify-center rounded-l-lg border border-r-0 border-slate-300 dark:border-slate-600',
            'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700',
            'focus:outline-none focus:ring-2 focus:ring-primary/50',
            'transition-colors',
            sizes.button,
            (min !== undefined && currentValue <= min) && 'opacity-50 cursor-not-allowed'
          )}
          disabled={min !== undefined && currentValue <= min}
        >
          <span className="material-symbols-outlined text-[18px]">remove</span>
        </button>
        <input
          ref={ref}
          id={id}
          type="number"
          value={currentValue ?? ''}
          onChange={handleInputChange}
          min={min}
          max={max}
          step={step}
          className={cn(
            'w-full rounded-none transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'bg-white dark:bg-[#131d26] border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white',
            'text-center [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
            sizes.input,
            error && 'border-red-500 focus:ring-red-500/50'
          )}
          {...props}
        />
        <button
          type="button"
          onClick={handleIncrement}
          className={cn(
            'flex items-center justify-center rounded-r-lg border border-l-0 border-slate-300 dark:border-slate-600',
            'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700',
            'focus:outline-none focus:ring-2 focus:ring-primary/50',
            'transition-colors',
            sizes.button,
            (max !== undefined && currentValue >= max) && 'opacity-50 cursor-not-allowed'
          )}
          disabled={max !== undefined && currentValue >= max}
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
        </button>
      </div>
    );
  }
);

NumberInput.displayName = 'NumberInput';