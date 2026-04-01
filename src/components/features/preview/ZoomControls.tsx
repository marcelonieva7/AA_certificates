'use client';

import React from 'react';

import { cn } from '@/lib/utils';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset?: () => void;
  minZoom?: number;
  maxZoom?: number;
  className?: string;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
  minZoom = 0.1,
  maxZoom = 3,
  className,
}) => {
  const zoomPercentage = Math.round(zoom * 100);
  const canZoomOut = zoom > minZoom;
  const canZoomIn = zoom < maxZoom;

  return (
    <div
      className={cn(
        'flex items-center gap-1 px-2 py-1.5 bg-white dark:bg-slate-800 rounded-full shadow-md border border-slate-200 dark:border-slate-700',
        className
      )}
    >
      <button
        onClick={onZoomOut}
        disabled={!canZoomOut}
        className={cn(
          'size-8 flex items-center justify-center rounded-full transition-colors',
          'hover:bg-slate-100 dark:hover:bg-slate-700',
          'text-slate-600 dark:text-slate-300',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'focus:outline-none focus:ring-2 focus:ring-primary/50'
        )}
        aria-label="Zoom out"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      <button
        onClick={onReset}
        disabled={!onReset}
        className={cn(
          'text-xs font-bold w-12 text-center text-slate-700 dark:text-slate-300 select-none',
          'hover:text-primary dark:hover:text-primary transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-primary/50 rounded'
        )}
        aria-label={`Reset zoom to 100% (currently ${zoomPercentage}%)`}
      >
        {zoomPercentage}%
      </button>

      <button
        onClick={onZoomIn}
        disabled={!canZoomIn}
        className={cn(
          'size-8 flex items-center justify-center rounded-full transition-colors',
          'hover:bg-slate-100 dark:hover:bg-slate-700',
          'text-slate-600 dark:text-slate-300',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'focus:outline-none focus:ring-2 focus:ring-primary/50'
        )}
        aria-label="Zoom in"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default ZoomControls;
