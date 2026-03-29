import * as React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: React.CSSProperties['width'];
  height?: React.CSSProperties['height'];
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = 'rectangular', width, height, ...props }, ref) => {
    const variantClasses = {
      text: 'rounded',
      circular: 'rounded-full',
      rectangular: 'rounded-lg',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'animate-pulse bg-slate-200 dark:bg-slate-700',
          variantClasses[variant],
          className
        )}
        style={{ width, height }}
        {...props}
      />
    );
  }
);
Skeleton.displayName = 'Skeleton';

// ============================================================================
// Skeleton.Card - Card skeleton for loading states
// ============================================================================

interface SkeletonCardProps {
  className?: string;
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({ className }) => {
  return (
    <div
      className={cn(
        'rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6',
        className
      )}
    >
      <div className="flex items-center gap-4 mb-4">
        <Skeleton variant="circular" width={40} height={40} />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="60%" height={16} />
          <Skeleton variant="text" width="40%" height={12} />
        </div>
      </div>
      <Skeleton variant="rectangular" height={80} className="mb-4" />
      <div className="flex gap-2">
        <Skeleton variant="rectangular" width={80} height={32} />
        <Skeleton variant="rectangular" width={80} height={32} />
      </div>
    </div>
  );
};

// ============================================================================
// Skeleton.Table - Table skeleton for loading states
// ============================================================================

interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  className?: string;
}

const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  columns = 4,
  className,
}) => {
  return (
    <div
      className={cn(
        'rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark overflow-hidden',
        className
      )}
    >
      <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-border-light dark:border-border-dark">
        <div className="flex">
          {Array.from({ length: columns }).map((_, i) => (
            <div
              key={i}
              className="flex-1 p-4"
            >
              <Skeleton variant="text" width="70%" height={12} />
            </div>
          ))}
        </div>
      </div>
      <div>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center gap-4 p-4 border-b border-border-light dark:border-border-dark last:border-0"
          >
            {Array.from({ length: columns }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={colIndex === 0 ? '40%' : colIndex === columns - 1 ? '20%' : '60%'}
                height={16}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// Skeleton.Avatar - Avatar skeleton
// ============================================================================

interface SkeletonAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

const SkeletonAvatar: React.FC<SkeletonAvatarProps> = ({ size = 'md', className }) => {
  return (
    <Skeleton
      variant="circular"
      width={sizeMap[size]}
      height={sizeMap[size]}
      className={className}
    />
  );
};

type SkeletonComponent = typeof Skeleton & {
  Card: typeof SkeletonCard;
  Table: typeof SkeletonTable;
  Avatar: typeof SkeletonAvatar;
};

(Skeleton as SkeletonComponent).Card = SkeletonCard;
(Skeleton as SkeletonComponent).Table = SkeletonTable;
(Skeleton as SkeletonComponent).Avatar = SkeletonAvatar;

export { Skeleton, type SkeletonProps, SkeletonCard, SkeletonTable, SkeletonAvatar };
