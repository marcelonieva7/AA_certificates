import * as React from 'react';
import { cn } from '@/lib/utils';

interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  variant?: 'solid' | 'dashed';
  orientation?: 'horizontal' | 'vertical';
  label?: string;
}

const Divider: React.FC<DividerProps> = ({
  className,
  variant = 'solid',
  orientation = 'horizontal',
  label,
  ...props
}) => {
  const orientationClasses = {
    horizontal: 'w-full h-px',
    vertical: 'w-px h-full',
  };

  const variantClasses = {
    solid: 'border-solid',
    dashed: 'border-dashed',
  };

  if (label) {
    return (
      <div
        className={cn(
          'flex items-center gap-4',
          orientation === 'horizontal' ? 'w-full' : 'h-full flex-col',
          className
        )}
      >
        <hr
          className={cn(
            'flex-1 border-border-light dark:border-border-dark',
            variantClasses[variant]
          )}
        />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        <hr
          className={cn(
            'flex-1 border-border-light dark:border-border-dark',
            variantClasses[variant]
          )}
        />
      </div>
    );
  }

  return (
    <hr
      className={cn(
        'border-0 bg-border-light dark:bg-border-dark',
        orientationClasses[orientation],
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
};
Divider.displayName = 'Divider';

export { Divider, type DividerProps };
