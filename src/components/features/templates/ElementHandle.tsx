'use client';

import { cn } from '@/lib/utils';

interface ElementHandleProps {
  position: 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
  onMouseDown: (e: React.MouseEvent, position: string) => void;
}

const positionClasses: Record<string, string> = {
  nw: '-top-1.5 -left-1.5 cursor-nwse-resize',
  ne: '-top-1.5 -right-1.5 cursor-nesw-resize',
  sw: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
  se: '-bottom-1.5 -right-1.5 cursor-nwse-resize',
  w: 'top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize',
  e: 'top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize',
  n: 'left-1/2 -translate-x-1/2 -top-1.5 cursor-ns-resize',
  s: 'left-1/2 -translate-x-1/2 -bottom-1.5 cursor-ns-resize',
};

export function ElementHandle({ position, onMouseDown }: ElementHandleProps) {
  return (
    <div
      className={cn(
        'absolute w-3 h-3 bg-white border border-primary z-50 rounded-full',
        positionClasses[position]
      )}
      onMouseDown={(e) => onMouseDown(e, position)}
    />
  );
}

export default ElementHandle;