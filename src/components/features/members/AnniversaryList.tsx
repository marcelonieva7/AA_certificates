import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useMemo } from 'react';

import { EmptyStateNoData } from '@/components/ui/data-display';
import { formatShortDate } from '@/utils';

import type { Member } from '@/types';

interface AnniversaryListProps {
  members: Member[];
  targetMonth: number;
  targetYear: number;
  onToggleExclusion?: (id: number) => void;
  excludedIds?: number[];
  className?: string;
}

const listVariants: Variants = {
  enter: (direction: number) => ({
    scale: 0.97,
    x: direction > 0 ? 12 : -12,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -12 : 12,
    opacity: 0,
    scale: 0.97,
  }),
};

export function AnniversaryList({
  members,
  targetMonth,
  targetYear,
  onToggleExclusion,
  excludedIds = [],
  className,
  showTimeBadge
}: AnniversaryListProps & { showTimeBadge?: boolean }) {
  const anniversaryMembers = useMemo(() => {
    return members
      .filter(m => {
        if (m.sobrietyDate.startsWith('0000')) {
          const parts = m.sobrietyDate.split('-');
          return parseInt(parts[1]) === targetMonth + 1;
        }
        const [, monthStr] = m.sobrietyDate.split('-');
        const month = parseInt(monthStr) - 1;
        return month === targetMonth;
      })
      .sort((a, b) => {
        const dayA = parseInt(a.sobrietyDate.split('-')[2]);
        const dayB = parseInt(b.sobrietyDate.split('-')[2]);
        return dayA - dayB;
      });
  }, [members, targetMonth]);

  const calculateTime = (dateStr: string): string => {
    if (dateStr.startsWith('0000')) return '';
    const start = new Date(dateStr);
    const diff = targetYear - start.getFullYear();
    return diff > 0 ? `${diff} Años` : 'Reciente';
  };

  if (anniversaryMembers.length === 0) {
    return (
      <motion.div
        key="empty"
        variants={listVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <EmptyStateNoData description="No hay aniversarios este mes." />
      </motion.div>
    );
  }

  return (
    <div className={className}>
      <AnimatePresence mode="wait">
        <motion.div
          key={`list-${targetMonth}`}
          variants={listVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <AnimatePresence initial>
            {anniversaryMembers.map((m, idx) => {
              const isExcluded = m.id !== undefined && excludedIds.includes(m.id);
              return (
                <motion.div
                  className={[
                    'flex justify-between items-center p-3 border rounded-lg shadow-sm transition-all',
                    isExcluded
                      ? 'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-800 opacity-75'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  ].join(' ')}
                  key={m.id}
                  layout
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: "easeOut", delay: idx * 0.07 + 0.2 }}
                >
                  <div className={isExcluded ? 'opacity-50' : ''}>
                    <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{m.name}</p>
                    <p className="text-xs text-slate-500">{formatShortDate(m.sobrietyDate)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {showTimeBadge && (
                      <span className={`text-xs font-bold px-2 py-1 rounded ${isExcluded ? 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400' : 'bg-primary/10 text-primary'}`}>
                        {calculateTime(m.sobrietyDate) || 'Aniv.'}
                      </span>
                    )}
                    {onToggleExclusion && m.id ? (
                      <button
                        onClick={() => onToggleExclusion(m.id!)}
                        className={`p-1.5 rounded-md transition-colors ${isExcluded ? 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300' : 'text-slate-400 hover:text-primary hover:bg-primary/5'}`}
                        title={isExcluded ? "Incluir en volante" : "Excluir de volante"}
                      >
                        <span className="material-symbols-outlined text-[20px]">{isExcluded ? 'visibility_off' : 'visibility'}</span>
                      </button>
                    ) : null}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}