import * as React from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, title, description, icon, action, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center text-center py-12 px-4',
          className
        )}
        {...props}
      >
        {icon && (
          <div className="mb-4 p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
            {icon}
          </div>
        )}
        <h3 className="text-slate-900 dark:text-white font-semibold text-lg mb-2">
          {title}
        </h3>
        {description && (
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6">
            {description}
          </p>
        )}
        {action && <div>{action}</div>}
      </div>
    );
  }
);
EmptyState.displayName = 'EmptyState';

// ============================================================================
// Pre-defined EmptyState variants for common use cases
// ============================================================================

type EmptyStateNoResultsProps = Omit<EmptyStateProps, 'title' | 'icon'>;

const EmptyStateNoResults: React.FC<EmptyStateNoResultsProps> = ({
  description = 'No se encontraron resultados para los filtros aplicados.',
  action,
  className,
  ...props
}) => {
  return (
    <EmptyState
      title="Sin resultados"
      description={description}
      className={className}
      {...props}
    >
      <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">
        search_off
      </span>
      {action}
    </EmptyState>
  );
};

type EmptyStateNoDataProps = Omit<EmptyStateProps, 'title' | 'icon'>;

const EmptyStateNoData: React.FC<EmptyStateNoDataProps> = ({
  description = 'No hay datos disponibles.',
  action,
  className,
  ...props
}) => {
  return (
    <EmptyState
      title="Sin datos"
      description={description}
      className={className}
      {...props}
    >
      <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">
        inbox
      </span>
      {action}
    </EmptyState>
  );
};

interface EmptyStateErrorProps extends Omit<EmptyStateProps, 'title' | 'icon'> {
  onRetry?: () => void;
}

const EmptyStateError: React.FC<EmptyStateErrorProps> = ({
  description = 'Ocurrió un error al cargar los datos.',
  onRetry,
  className,
  ...props
}) => {
  return (
    <EmptyState
      title="Error"
      description={description}
      className={className}
      {...props}
    >
      <span className="material-symbols-outlined text-4xl text-red-300 dark:text-red-600 mb-2">
        error
      </span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
        >
          Reintentar
        </button>
      )}
    </EmptyState>
  );
};

type EmptyStateComponent = typeof EmptyState & {
  NoResults: typeof EmptyStateNoResults;
  NoData: typeof EmptyStateNoData;
  Error: typeof EmptyStateError;
};

(EmptyState as EmptyStateComponent).NoResults = EmptyStateNoResults;
(EmptyState as EmptyStateComponent).NoData = EmptyStateNoData;
(EmptyState as EmptyStateComponent).Error = EmptyStateError;

export { EmptyState, type EmptyStateProps, EmptyStateNoResults, EmptyStateNoData, EmptyStateError };
