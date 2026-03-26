'use client';

import React from 'react';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';

import { cn } from '@/lib/utils';

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProviderProps {
  children: React.ReactNode;
  delay?: number;
  closeDelay?: number;
}

export const TooltipProvider: React.FC<TooltipProviderProps> = ({ 
  children, 
  delay = 300,
  closeDelay = 200 
}) => {
  return (
    <BaseTooltip.Provider delay={delay} closeDelay={closeDelay}>
      {children}
    </BaseTooltip.Provider>
  );
};

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: TooltipSide;
  sideOffset?: number;
  delay?: number;
  className?: string;
  contentClassName?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = 'top',
  sideOffset = 10,
  className,
  contentClassName,
}) => {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger className={cn('cursor-pointer', className)}>
        {children}
      </BaseTooltip.Trigger>
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={sideOffset}>
          <BaseTooltip.Popup
            className={cn(
              'rounded-md bg-slate-900 dark:bg-slate-100 px-3 py-1.5 text-sm text-white dark:text-slate-900',
              'shadow-lg transition-all duration-150',
              'data-[ending-style]:opacity-0 data-[starting-style]:opacity-0',
              'data-[ending-style]:scale-95 data-[starting-style]:scale-95',
              contentClassName
            )}
          >
            <BaseTooltip.Arrow className="text-slate-900 dark:text-slate-100">
              <svg width="12" height="6" viewBox="0 0 12 6" fill="currentColor">
                <path d="M6 0L12 6H0L6 0Z" />
              </svg>
            </BaseTooltip.Arrow>
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
};

export default Tooltip;
