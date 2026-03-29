'use client';

import * as React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  isCurrentPage?: boolean;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
  listClassName?: string;
  itemClassName?: string;
  linkClassName?: string;
  activeClassName?: string;
}

const defaultSeparator = (
  <span className="material-symbols-outlined text-sm text-slate-400 mx-1">
    chevron_right
  </span>
);

export function Breadcrumbs({
  items,
  separator = defaultSeparator,
  className,
  listClassName,
  itemClassName,
  linkClassName,
  activeClassName,
}: BreadcrumbsProps) {
  return (
    <nav
      className={cn('flex', className)}
      aria-label="Breadcrumb"
    >
      <ol
        className={cn(
          'flex flex-wrap items-center gap-0.5',
          listClassName
        )}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isClickable = item.href && !item.isCurrentPage;

          return (
            <li
              key={index}
              className={cn(
                'flex items-center',
                itemClassName
              )}
            >
              {isClickable ? (
                <Link
                  to={item.href!}
                  className={cn(
                    'text-sm font-medium text-slate-500 dark:text-slate-400',
                    'hover:text-primary dark:hover:text-primary',
                    'transition-colors',
                    linkClassName
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    'text-sm font-medium',
                    isLast
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400',
                    isLast && activeClassName
                  )}
                  aria-current={item.isCurrentPage ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast && separator}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
