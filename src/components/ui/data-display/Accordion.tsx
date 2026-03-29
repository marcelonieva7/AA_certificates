'use client';

import * as React from 'react';
import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { cn } from '@/lib/utils';

interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
  className?: string;
  defaultValue?: string[];
}

const PlusIcon: React.FC<React.ComponentProps<'svg'>> = (props) => (
  <svg viewBox="0 0 12 12" fill="currentcolor" {...props}>
    <path d="M6.75 0H5.25V5.25H0V6.75L5.25 6.75V12H6.75V6.75L12 6.75V5.25H6.75V0Z" />
  </svg>
);

const Accordion: React.FC<AccordionProps> = ({
  items,
  multiple = false,
  className,
  defaultValue,
}) => {
  return (
    <BaseAccordion.Root
      multiple={multiple}
      defaultValue={defaultValue}
      className={cn(
        'flex w-full flex-col justify-center text-slate-900 dark:text-white',
        className
      )}
    >
      {items.map((item) => (
        <BaseAccordion.Item
          key={item.id}
          className="border-b border-border-light dark:border-border-dark"
        >
          <BaseAccordion.Header>
            <BaseAccordion.Trigger
              className={cn(
                'group relative flex w-full items-baseline justify-between gap-4',
                'bg-transparent py-3 pr-2 pl-4 text-left font-medium',
                'hover:bg-slate-50 dark:hover:bg-slate-800',
                'focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-primary',
                'transition-colors'
              )}
            >
              {item.title}
              <PlusIcon
                className={cn(
                  'mr-2 size-3 shrink-0 text-slate-400 transition-transform ease-out',
                  'group-data-[panel-open]:rotate-45'
                )}
              />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel
            className={cn(
              'h-[var(--accordion-panel-height)] overflow-hidden px-4 py-3',
              'text-slate-600 dark:text-slate-300 text-sm',
              'transition-[height] ease-out data-[ending-style]:h-0 data-[starting-style]:h-0'
            )}
          >
            {item.content}
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
};

Accordion.displayName = 'Accordion';

// ============================================================================
// Accordion.AccordionItem - Compound component style
// ============================================================================

interface AccordionItemProps {
  value: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}

const AccordionItem: React.FC<AccordionItemProps> = ({
  value,
  title,
  children,
  className,
}) => {
  return (
    <BaseAccordion.Item value={value} className={className}>
      <BaseAccordion.Header>
        <BaseAccordion.Trigger
          className={cn(
            'group relative flex w-full items-baseline justify-between gap-4',
            'bg-transparent py-3 pr-2 pl-4 text-left font-medium',
            'hover:bg-slate-50 dark:hover:bg-slate-800',
            'focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-primary',
            'transition-colors'
          )}
        >
          {title}
          <PlusIcon
            className={cn(
              'mr-2 size-3 shrink-0 text-slate-400 transition-transform ease-out',
              'group-data-[panel-open]:rotate-45'
            )}
          />
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel
        className={cn(
          'h-[var(--accordion-panel-height)] overflow-hidden px-4 py-3',
          'text-slate-600 dark:text-slate-300 text-sm',
          'transition-[height] ease-out data-[ending-style]:h-0 data-[starting-style]:h-0'
        )}
      >
        {children}
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
};
AccordionItem.displayName = 'AccordionItem';

type AccordionComponent = typeof Accordion & {
  Item: typeof AccordionItem;
  Root: typeof BaseAccordion.Root;
  Header: typeof BaseAccordion.Header;
  Trigger: typeof BaseAccordion.Trigger;
  Panel: typeof BaseAccordion.Panel;
};

(Accordion as AccordionComponent).Item = AccordionItem;
(Accordion as AccordionComponent).Root = BaseAccordion.Root;
(Accordion as AccordionComponent).Header = BaseAccordion.Header;
(Accordion as AccordionComponent).Trigger = BaseAccordion.Trigger;
(Accordion as AccordionComponent).Panel = BaseAccordion.Panel;

export { Accordion, type AccordionProps };
