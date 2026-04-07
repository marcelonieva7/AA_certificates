import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useMemo } from 'react';

interface MonthPickerProps {
  monthOffset: number;
  onMonthChange: (offset: number) => void;
  className?: string;
}

const monthNameVariants: Variants = {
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

export function MonthPicker({ monthOffset, onMonthChange, className }: MonthPickerProps) {
  const currentDate = useMemo(() => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() + monthOffset);
    return date;
  }, [monthOffset]);

  const displayText = useMemo(() => {
    const monthName = currentDate.toLocaleDateString('es-ES', { month: 'long' });
    return `${monthName} ${currentDate.getFullYear()}`;
  }, [currentDate]);

  const direction = monthOffset > 0 ? 1 : -1;

  return (
    <div className={`flex flex-col w-full ${className}`}>
      <p className="text-slate-900 dark:text-slate-200 text-sm font-medium pb-2">Mes del Volante</p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onMonthChange(-1)}
          className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">chevron_left</span>
        </button>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${monthOffset}`}
            className="flex-1 text-center font-bold text-primary capitalize bg-slate-50 dark:bg-slate-800 py-2 rounded"
            variants={monthNameVariants}
            custom={direction}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: 0.25,
              ease: "easeOut",
            }}
          >
            {displayText}
          </motion.div>
        </AnimatePresence>
        <button
          onClick={() => onMonthChange(1)}
          className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">chevron_right</span>
        </button>
      </div>
    </div>
  );
}