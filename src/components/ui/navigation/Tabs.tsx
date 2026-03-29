'use client';

import * as React from 'react';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { cn } from '@/lib/utils';

export interface TabItem {
  value: string;
  label: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  indicatorClassName?: string;
  orientation?: 'horizontal' | 'vertical';
}

export function Tabs({
  items,
  defaultValue,
  value,
  onValueChange,
  className,
  indicatorClassName,
  orientation = 'horizontal',
}: TabsProps) {
  const defaultTabValue = defaultValue || items[0]?.value;

  return (
    <BaseTabs.Root
      defaultValue={defaultTabValue}
      value={value}
      onValueChange={onValueChange}
      className={cn('flex', orientation === 'vertical' && 'flex-row', className)}
    >
      <BaseTabs.List
        className={cn(
          'relative z-0 flex gap-1',
          orientation === 'horizontal' ? 'flex-row' : 'flex-col',
          'border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark'
        )}
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(
              'flex items-center justify-center px-4 py-3 text-sm font-bold border-b-2 transition-colors',
              'border-transparent text-slate-500 dark:text-slate-400',
              'hover:text-slate-900 dark:hover:text-white',
              'data-[active]:border-primary data-[active]:text-primary',
              'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
              'outline-hidden select-none',
              'focus-visible:relative focus-visible:before:absolute focus-visible:before:inset-1 focus-visible:before:rounded-md focus-visible:before:outline focus-visible:before:outline-2 focus-visible:before:outline-primary/50'
            )}
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator
          className={cn(
            'absolute z-[-1] h-[2px] bg-primary transition-all duration-200 ease-out',
            orientation === 'horizontal' 
              ? 'bottom-0 w-[var(--tab-indicator-width)] translate-x-[var(--tab-indicator-left)]' 
              : 'left-0 w-[2px] h-[var(--tab-indicator-height)] translate-y-[var(--tab-indicator-top)]',
            indicatorClassName
          )}
        />
      </BaseTabs.List>
      <div className="flex-1 overflow-auto">
        {items.map((item) => (
          <BaseTabs.Panel
            key={item.value}
            value={item.value}
            className={cn(
              'outline-hidden',
              'data-[starting-style]:animate-fade-in data-[ending-style]:animate-fade-in'
            )}
          >
            {item.content}
          </BaseTabs.Panel>
        ))}
      </div>
    </BaseTabs.Root>
  );
}

export { Tabs as TabsRoot, Tabs as TabsList, Tabs as TabsTab, Tabs as TabsIndicator, Tabs as TabsPanel } from '@base-ui/react/tabs';
