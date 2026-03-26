'use client';

import React from 'react';
import { Menu as BaseMenu } from '@base-ui/react/menu';

import { cn } from '@/lib/utils';

export interface MenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  separator?: boolean;
  submenu?: MenuItem[];
}

interface MenuProps {
  trigger: React.ReactNode;
  items: MenuItem[];
  className?: string;
}

export const Menu: React.FC<MenuProps> = ({ trigger, items, className }) => {
  const renderItem = (item: MenuItem, index: number) => {
    if (item.separator) {
      return <BaseMenu.Separator key={`sep-${index}`} className="my-1.5 h-px bg-slate-200 dark:bg-slate-700" />;
    }

    if (item.submenu) {
      return (
        <BaseMenu.SubmenuRoot key={`sub-${index}`}>
          <BaseMenu.SubmenuTrigger
            className={cn(
              'flex w-full cursor-default items-center justify-between gap-4 px-4 py-2 text-sm outline-none',
              'select-none data-[highlighted]:relative data-[highlighted]:z-0',
              'data-[highlighted]:text-slate-900 dark:data-[highlighted]:text-white',
              'data-[highlighted]:before:absolute data-[highlighted]:before:inset-x-1 data-[highlighted]:before:inset-y-0',
              'data-[highlighted]:before:z-[-1] data-[highlighted]:before:rounded-sm',
              'data-[highlighted]:before:bg-slate-100 dark:data-[highlighted]:before:bg-slate-800',
              'data-[popup-open]:relative data-[popup-open]:z-0',
              'data-[popup-open]:text-slate-900 dark:data-[popup-open]:text-white',
              'data-[popup-open]:before:absolute data-[popup-open]:before:inset-x-1 data-[popup-open]:before:inset-y-0',
              'data-[popup-open]:before:z-[-1] data-[popup-open]:before:rounded-sm',
              'data-[popup-open]:before:bg-slate-100 dark:data-[popup-open]:before:bg-slate-800',
              item.disabled && 'opacity-50 cursor-not-allowed'
            )}
            disabled={item.disabled}
          >
            <span className="flex items-center gap-3">
              {item.icon}
              {item.label}
            </span>
            <span className="material-symbols-outlined text-sm">chevron_right</span>
          </BaseMenu.SubmenuTrigger>
          <BaseMenu.Portal>
            <BaseMenu.Positioner sideOffset={8} alignOffset={-4}>
              <BaseMenu.Popup
                className={cn(
                  'origin-[var(--transform-origin)] rounded-md bg-white dark:bg-slate-900 py-1 shadow-lg',
                  'outline outline-1 outline-slate-200 dark:outline-slate-700',
                  'data-[ending-style]:opacity-0 data-[ending-style]:transition-opacity data-[instant]:transition-none'
                )}
              >
                {item.submenu.map((subItem, subIndex) => renderItem(subItem, subIndex))}
              </BaseMenu.Popup>
            </BaseMenu.Positioner>
          </BaseMenu.Portal>
        </BaseMenu.SubmenuRoot>
      );
    }

    return (
      <BaseMenu.Item
        key={`item-${index}`}
        onClick={item.onClick}
        disabled={item.disabled}
        className={cn(
          'flex cursor-default items-center gap-3 px-4 py-2 text-sm outline-none',
          'select-none data-[highlighted]:relative data-[highlighted]:z-0',
          'data-[highlighted]:text-slate-900 dark:data-[highlighted]:text-white',
          'data-[highlighted]:before:absolute data-[highlighted]:before:inset-x-1 data-[highlighted]:before:inset-y-0',
          'data-[highlighted]:before:z-[-1] data-[highlighted]:before:rounded-sm',
          'data-[highlighted]:before:bg-slate-100 dark:data-[highlighted]:before:bg-slate-800',
          item.disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        {item.icon}
        {item.label}
      </BaseMenu.Item>
    );
  };

  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger className={cn('cursor-pointer', className)}>
        {trigger}
      </BaseMenu.Trigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner sideOffset={8}>
          <BaseMenu.Popup
            className={cn(
              'origin-[var(--transform-origin)] rounded-md bg-white dark:bg-slate-900 py-1 shadow-lg min-w-[180px]',
              'outline outline-1 outline-slate-200 dark:outline-slate-700',
              'data-[ending-style]:opacity-0 data-[ending-style]:transition-opacity data-[instant]:transition-none'
            )}
          >
            {items.map((item, index) => renderItem(item, index))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
};

export const MenuSeparator: React.FC<{ className?: string }> = ({ className }) => (
  <BaseMenu.Separator className={cn('my-1.5 h-px bg-slate-200 dark:bg-slate-700', className)} />
);

export default Menu;
