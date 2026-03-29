import * as React from 'react';
import { cn } from '@/lib/utils';

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'white' | 'slate';
}

const sizeClasses = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-8 border-3',
  xl: 'size-12 border-4',
};

const colorClasses = {
  primary: 'border-primary/30 border-t-primary',
  white: 'border-white/30 border-t-white',
  slate: 'border-slate-300 dark:border-slate-600 border-t-slate-600 dark:border-t-slate-400',
};

const Spinner: React.FC<SpinnerProps> = ({
  className,
  size = 'md',
  color = 'primary',
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-full animate-spin',
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      {...props}
    />
  );
};
Spinner.displayName = 'Spinner';

// ============================================================================
// Spinner.WithText - Spinner with loading text
// ============================================================================

interface SpinnerWithTextProps extends SpinnerProps {
  text?: string;
  textPosition?: 'right' | 'bottom';
}

const SpinnerWithText: React.FC<SpinnerWithTextProps> = ({
  className,
  text = 'Cargando...',
  textPosition = 'right',
  ...props
}) => {
  const containerClasses = {
    right: 'flex items-center gap-2',
    bottom: 'flex flex-col items-center gap-2',
  };

  return (
    <div className={cn(containerClasses[textPosition], className)}>
      <Spinner {...props} />
      <span className="text-sm text-slate-500 dark:text-slate-400">{text}</span>
    </div>
  );
};
SpinnerWithText.displayName = 'SpinnerWithText';

// ============================================================================
// Spinner.Overlay - Full screen loading overlay
// ============================================================================

interface SpinnerOverlayProps {
  show?: boolean;
  message?: string;
  className?: string;
}

const SpinnerOverlay: React.FC<SpinnerOverlayProps> = ({
  show = true,
  message,
  className,
}) => {
  if (!show) return null;

  return (
    <div
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-sm z-50',
        className
      )}
    >
      <Spinner size="lg" />
      {message && (
        <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          {message}
        </p>
      )}
    </div>
  );
};
SpinnerOverlay.displayName = 'SpinnerOverlay';

type SpinnerComponent = typeof Spinner & {
  WithText: typeof SpinnerWithText;
  Overlay: typeof SpinnerOverlay;
};

(Spinner as SpinnerComponent).WithText = SpinnerWithText;
(Spinner as SpinnerComponent).Overlay = SpinnerOverlay;

export { Spinner, type SpinnerProps, SpinnerWithText, SpinnerOverlay };
