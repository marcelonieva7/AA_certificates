import * as React from 'react';
import { Progress as BaseProgress } from '@base-ui/react/progress';
import { cn } from '@/lib/utils';

interface ProgressProps {
  value?: number;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'error';
  showValue?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const colorClasses: Record<NonNullable<ProgressProps['color']>, string> = {
  primary: 'bg-primary',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
};

const Progress: React.FC<ProgressProps> = ({
  className,
  size = 'md',
  color = 'primary',
  showValue,
  value = 0,
}) => {
  const trackClass = cn(
    'w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 shadow-[inset_0_0_0_1px]',
    sizeClasses[size],
    className
  );

  const indicatorClass = cn(
    'h-full transition-all duration-300',
    colorClasses[color]
  );

  return (
    <BaseProgress.Root
      value={value}
      className={cn('grid w-full gap-1', showValue && 'grid-cols-[1fr_auto]')}
    >
      <BaseProgress.Track className={trackClass}>
        <BaseProgress.Indicator className={indicatorClass} />
      </BaseProgress.Track>
      {showValue && (
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300 text-right">
          {Math.round(value)}%
        </span>
      )}
    </BaseProgress.Root>
  );
};
Progress.displayName = 'Progress';

// ============================================================================
// Progress.Label - Label for the progress bar
// ============================================================================

type ProgressLabelProps = React.ComponentProps<typeof BaseProgress.Label>;

const ProgressLabel: React.FC<ProgressLabelProps> = ({ className, children, ...props }) => {
  return (
    <BaseProgress.Label
      className={cn('text-sm font-medium text-slate-700 dark:text-slate-200', className)}
      {...props}
    >
      {children}
    </BaseProgress.Label>
  );
};
ProgressLabel.displayName = 'ProgressLabel';

// ============================================================================
// Progress.ValueText - Custom value display
// ============================================================================

type ProgressValueTextProps = React.ComponentProps<typeof BaseProgress.Value>;

const ProgressValueText: React.FC<ProgressValueTextProps> = ({ className, children, ...props }) => {
  return (
    <BaseProgress.Value
      className={cn('text-sm font-medium text-slate-600 dark:text-slate-300', className)}
      {...props}
    >
      {children}
    </BaseProgress.Value>
  );
};
ProgressValueText.displayName = 'ProgressValueText';

type ProgressComponent = typeof Progress & {
  Label: typeof ProgressLabel;
  ValueText: typeof ProgressValueText;
  Track: typeof BaseProgress.Track;
  Indicator: typeof BaseProgress.Indicator;
  Root: typeof BaseProgress.Root;
  Value: typeof BaseProgress.Value;
};

(Progress as ProgressComponent).Label = ProgressLabel;
(Progress as ProgressComponent).ValueText = ProgressValueText;
(Progress as ProgressComponent).Track = BaseProgress.Track;
(Progress as ProgressComponent).Indicator = BaseProgress.Indicator;
(Progress as ProgressComponent).Root = BaseProgress.Root;
(Progress as ProgressComponent).Value = BaseProgress.Value;

export { Progress, type ProgressProps };
