'use client';

import React from 'react';
import { Drawer as BaseDrawer } from '@base-ui/react/drawer';

import { cn } from '@/lib/utils';

export type DrawerPosition = 'bottom' | 'left' | 'right';

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position?: DrawerPosition;
  children: React.ReactNode;
  className?: string;
}

const positionClasses: Record<DrawerPosition, string> = {
  bottom: 'items-end justify-center',
  left: 'items-center justify-start',
  right: 'items-center justify-end',
};

const popupClasses: Record<DrawerPosition, string> = {
  bottom: 'rounded-t-2xl w-full max-h-[80vh]',
  left: 'rounded-r-2xl h-full max-w-[80vw] ml-0',
  right: 'rounded-l-2xl h-full max-w-[80vw] mr-0',
};

const swipeDirection: Record<DrawerPosition, 'down' | 'left' | 'right'> = {
  bottom: 'down',
  left: 'left',
  right: 'right',
};

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onOpenChange,
  position = 'bottom',
  children,
  className,
}) => {
  return (
    <BaseDrawer.Root open={open} onOpenChange={onOpenChange} swipeDirection={swipeDirection[position]}>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop
          className={cn(
            'fixed inset-0 z-50 min-h-dvh bg-black/50 transition-opacity duration-300',
            'data-[ending-style]:opacity-0 data-[starting-style]:opacity-0',
            'supports-[-webkit-touch-callout:none]:absolute'
          )}
        />
        <BaseDrawer.Viewport className={cn('fixed inset-0 flex', positionClasses[position])}>
          <BaseDrawer.Popup
            className={cn(
              'bg-white dark:bg-slate-900 outline outline-1 outline-slate-200 dark:outline-slate-700',
              'transition-transform duration-300 ease-out',
              'data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
              position === 'left' && 'data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full',
              position === 'right' && 'data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full',
              popupClasses[position],
              className
            )}
          >
            <div className={cn(
              'w-12 h-1 mx-auto rounded-full bg-slate-300 dark:bg-slate-600 mb-4',
              position === 'left' || position === 'right' ? 'absolute top-4 left-1/2 -translate-x-1/2' : ''
            )} />
            {children}
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
};

interface DrawerWithTriggerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position?: DrawerPosition;
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const DrawerWithTrigger: React.FC<DrawerWithTriggerProps> = ({
  open,
  onOpenChange,
  position = 'bottom',
  trigger,
  children,
  className,
}) => {
  return (
    <BaseDrawer.Root open={open} onOpenChange={onOpenChange} swipeDirection={swipeDirection[position]}>
      <BaseDrawer.Trigger className="cursor-pointer">{trigger}</BaseDrawer.Trigger>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop
          className={cn(
            'fixed inset-0 z-50 min-h-dvh bg-black/50 transition-opacity duration-300',
            'data-[ending-style]:opacity-0 data-[starting-style]:opacity-0',
            'supports-[-webkit-touch-callout:none]:absolute'
          )}
        />
        <BaseDrawer.Viewport className={cn('fixed inset-0 flex', positionClasses[position])}>
          <BaseDrawer.Popup
            className={cn(
              'bg-white dark:bg-slate-900 outline outline-1 outline-slate-200 dark:outline-slate-700',
              'transition-transform duration-300 ease-out',
              'data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
              position === 'left' && 'data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full',
              position === 'right' && 'data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full',
              popupClasses[position],
              className
            )}
          >
            <div className={cn(
              'w-12 h-1 mx-auto rounded-full bg-slate-300 dark:bg-slate-600 mb-4',
              position === 'left' || position === 'right' ? 'absolute top-4 left-1/2 -translate-x-1/2' : ''
            )} />
            {children}
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
};

export default Drawer;
