'use client';

import React from 'react';
import { Popover as BasePopover } from '@base-ui/react/popover';

import { cn } from '@/lib/utils';

export type PopoverSide = 'top' | 'bottom' | 'left' | 'right';

interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: React.ReactNode;
  content: React.ReactNode;
  side?: PopoverSide;
  sideOffset?: number;
  className?: string;
  contentClassName?: string;
}

export const Popover: React.FC<PopoverProps> = ({
  open,
  onOpenChange,
  trigger,
  content,
  side = 'bottom',
  sideOffset = 8,
  className,
  contentClassName,
}) => {
  return (
    <BasePopover.Root open={open} onOpenChange={onOpenChange}>
      <BasePopover.Trigger className={cn('cursor-pointer', className)}>
        {trigger}
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} sideOffset={sideOffset} className="z-[10000]">
          <BasePopover.Popup
            className={cn(
              'rounded-lg bg-white dark:bg-slate-900 p-4 shadow-lg',
              'outline outline-1 outline-slate-200 dark:outline-slate-700',
              'transition-all duration-150',
              'data-[ending-style]:opacity-0 data-[starting-style]:opacity-0',
              contentClassName
            )}
          >
            <BasePopover.Arrow className="text-slate-200 dark:text-slate-700">
              <svg width="16" height="8" viewBox="0 0 16 8" fill="currentColor">
                <path d="M0 8L8 0L16 8H0Z" />
              </svg>
            </BasePopover.Arrow>
            {content}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
};

export default Popover;
