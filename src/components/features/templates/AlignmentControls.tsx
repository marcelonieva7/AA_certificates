'use client';

import { cn } from '@/lib/utils';

interface AlignmentControlsProps {
  align: 'left' | 'center' | 'right';
  fontWeight: 'normal' | 'bold';
  onAlignChange: (align: 'left' | 'center' | 'right') => void;
  onFontWeightChange: (fontWeight: 'normal' | 'bold') => void;
  className?: string;
}

export function AlignmentControls({
  align,
  fontWeight,
  onAlignChange,
  onFontWeightChange,
  className,
}: AlignmentControlsProps) {
  return (
    <div className={cn('flex gap-2', className)}>
      <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg p-1 flex">
        {(['left', 'center', 'right'] as const).map((alignOption) => (
          <button
            key={alignOption}
            onClick={() => onAlignChange(alignOption)}
            className={cn(
              'flex-1 h-8 rounded flex items-center justify-center transition-colors',
              align === alignOption 
                ? 'bg-slate-200 dark:bg-slate-600 text-slate-900 dark:text-white' 
                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
            )}
            title={`Alinear ${alignOption}`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {alignOption === 'left' ? 'format_align_left' : alignOption === 'center' ? 'format_align_center' : 'format_align_right'}
            </span>
          </button>
        ))}
      </div>
      <button
        onClick={() => onFontWeightChange(fontWeight === 'bold' ? 'normal' : 'bold')}
        className={cn(
          'w-12 h-10 border border-slate-300 dark:border-slate-600 rounded-lg flex items-center justify-center transition-colors',
          fontWeight === 'bold' 
            ? 'bg-slate-200 dark:bg-slate-600 text-slate-900 dark:text-white border-slate-400' 
            : 'bg-white dark:bg-slate-800 text-slate-400 hover:border-primary'
        )}
        title="Negrita"
      >
        <span className="material-symbols-outlined text-[20px]">format_bold</span>
      </button>
    </div>
  );
}

export default AlignmentControls;