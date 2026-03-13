import { Input as BaseInput } from '@base-ui/react/input';
import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

interface InputProps extends Omit<React.ComponentProps<typeof BaseInput>, 'size'> {
  variant?: 'default' | 'filled' | 'outline';
  inputSize?: 'sm' | 'md' | 'lg';
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'default', inputSize = 'md', error, ...props }, ref) => {
    return (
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
          error && 'border-red-500 focus:ring-red-500/50',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';