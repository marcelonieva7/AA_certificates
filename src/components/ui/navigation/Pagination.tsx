'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  siblings?: number;
  boundaries?: number;
  className?: string;
  showEllipsis?: boolean;
}

interface PaginationButtonProps {
  page: number | 'ellipsis';
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function PaginationButton({ page, isActive, onClick, children }: PaginationButtonProps) {
  if (page === 'ellipsis') {
    return (
      <span className="flex h-10 w-10 items-center justify-center text-slate-400">
        <span className="material-symbols-outlined text-lg">more_horiz</span>
      </span>
    );
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex h-10 min-w-[2.5rem] items-center justify-center rounded-lg text-sm font-medium transition-colors',
        'text-slate-600 dark:text-slate-400',
        'hover:bg-slate-100 dark:hover:bg-slate-800',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        isActive
          ? 'bg-primary text-white'
          : 'bg-transparent'
      )}
    >
      {children}
    </button>
  );
}

export function Pagination({
  totalPages,
  currentPage,
  onPageChange,
  siblings = 1,
  boundaries = 1,
  className,
  showEllipsis = true,
}: PaginationProps) {
  const getPageNumbers = React.useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    
    if (totalPages <= 0) return pages;

    const addPage = (page: number) => {
      if (!pages.includes(page)) {
        pages.push(page);
      }
    };

    addPage(1);

    if (boundaries > 1) {
      for (let i = 2; i <= Math.min(boundaries, totalPages); i++) {
        addPage(i);
      }
    }

    if (showEllipsis && currentPage > boundaries + siblings + 2) {
      if (boundaries > 0) {
        pages.push('ellipsis');
      }
    }

    const start = Math.max(boundaries + 1, currentPage - siblings);
    const end = Math.min(totalPages - boundaries, currentPage + siblings);

    for (let i = start; i <= end; i++) {
      addPage(i);
    }

    if (showEllipsis && currentPage < totalPages - boundaries - siblings - 1) {
      if (boundaries > 0) {
        pages.push('ellipsis');
      }
    }

    if (boundaries > 1 && totalPages > boundaries) {
      for (let i = totalPages - boundaries + 1; i < totalPages; i++) {
        addPage(i);
      }
    }

    addPage(totalPages);

    return pages;
  }, [totalPages, currentPage, siblings, boundaries, showEllipsis]);

  const handlePrev = () => {
    if (currentPage > 0) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      onPageChange(currentPage + 1);
    }
  };

  if (totalPages <= 1) return null;

  return (
    <nav
      className={cn(
        'flex items-center gap-1',
        className
      )}
      aria-label="Pagination"
    >
      <button
        onClick={handlePrev}
        disabled={currentPage === 0}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors',
          'text-slate-600 dark:text-slate-400',
          'hover:bg-slate-100 dark:hover:bg-slate-800',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          'disabled:opacity-50 disabled:pointer-events-none'
        )}
        aria-label="Previous page"
      >
        <span className="material-symbols-outlined text-lg">chevron_left</span>
      </button>

      <div className="flex items-center gap-1">
        {getPageNumbers.map((page, index) => (
          <PaginationButton
            key={`${page}-${index}`}
            page={page}
            isActive={page === currentPage}
            onClick={() => typeof page === 'number' && onPageChange(page)}
          >
            {typeof page === 'number' ? page + 1 : page}
          </PaginationButton>
        ))}
      </div>

      <button
        onClick={handleNext}
        disabled={currentPage === totalPages - 1}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors',
          'text-slate-600 dark:text-slate-400',
          'hover:bg-slate-100 dark:hover:bg-slate-800',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          'disabled:opacity-50 disabled:pointer-events-none'
        )}
        aria-label="Next page"
      >
        <span className="material-symbols-outlined text-lg">chevron_right</span>
      </button>
    </nav>
  );
}
