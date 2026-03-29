'use client';

import * as React from 'react';
import { Tabs } from '@base-ui/react/tabs';
import { cn } from '@/lib/utils';

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-8 text-xs px-2',
  md: 'h-10 text-sm px-3',
  lg: 'h-12 text-base px-4',
};

export function SegmentedControl({
  options,
  value,
  onValueChange,
  className,
  size = 'md',
}: SegmentedControlProps) {
  return (
    <Tabs.Root
      value={value}
      onValueChange={onValueChange}
      className={cn('relative rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50', className)}
    >
      <Tabs.List className="relative z-0 flex h-full gap-1 p-1">
        {options.map((option) => (
          <Tabs.Tab
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              'flex flex-1 items-center justify-center rounded-md font-medium transition-all',
              'text-slate-600 dark:text-slate-400',
              'outline-hidden select-none',
              'hover:text-slate-900 dark:hover:text-slate-200',
              'hover:bg-slate-100 dark:hover:bg-slate-700',
              'focus-visible:relative focus-visible:before:absolute focus-visible:before:inset-1 focus-visible:before:rounded-md focus-visible:before:outline focus-visible:before:outline-2 focus-visible:before:outline-primary/50',
              'data-[active]:bg-white dark:data-[active]:bg-slate-800',
              'data-[active]:text-slate-900 dark:data-[active]:text-white',
              'data-[active]:shadow-sm',
              'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
              sizeClasses[size]
            )}
          >
            {option.label}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator
          className="absolute z-[-1] rounded-md bg-white dark:bg-slate-800 shadow-sm transition-all duration-200 ease-out data-[orientation=horizontal]:h-[calc(100%-8px)] data-[orientation=horizontal]:top-1 data-[orientation=horizontal]:w-[var(--segmented-control-segment-width)] data-[orientation=horizontal]:translate-x-[var(--segmented-control-segment-left)]"
        />
      </Tabs.List>
    </Tabs.Root>
  );
}
