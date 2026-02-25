import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import type { Member } from "@/types";

type Props = {
  members: Member[]
  close: () => void
  handleGenerateCertificate: (memberId: number) => void
}

const monthVariants = {
  enter: (direction: number) => ({

    scale: direction === 0 ? 0.98 : 1,
    x: direction > 0 ? 40 : -40,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -40 : 40,
    opacity: 0,
  }),
};

const monthHeaderVariants = {
  enter: (direction: number) => ({
    scale: 0.97,
    y: direction > 0 ? 12 : -12,
    opacity: 0,
  }),
  center: {
    y: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    y: direction > 0 ? -12 : 12,
    opacity: 0,
    scale: 0.97,
  }),
};

export const MemberCalendar: React.FC<Props> = ({ members, close, handleGenerateCertificate }) => {
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const [direction, setDirection] = useState<1 | -1 | 0>(1);

  const handlePrevMonth = () => {
    setDirection(-1);
    setCalendarDate(prevDate => new Date(prevDate.getFullYear(), prevDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setDirection(1);
    setCalendarDate(prevDate => new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 1));
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const renderCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month); // 0 = Sunday

    const days = [];

    // Empty cells for days before the 1st
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div
          key={`empty-${i}`}
          className={clsx(
            'h-24 md:h-32 bg-slate-50/50 dark:bg-slate-800/30 border-r border-b',
            'border-slate-200 dark:border-slate-700'
          )}
        >
        </div>
      );
    }

    // Actual days
    for (let day = 1; day <= daysInMonth; day++) {
      // Find members for this day
      const dayMembers = members.filter(m => {
        const parts = m.sobrietyDate.split('-');
        const mMonth = parseInt(parts[1]) - 1; // 0-11
        const mDay = parseInt(parts[2]);
        if (mMonth === 1 && mDay === 29 && month === 1 && day === 28) {
          return true
        }
        return mMonth === month && mDay === day;
      });

      const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

      days.push(
        <div
          key={day}
          className={clsx(
            "h-24 md:h-32 border-r border-b border-slate-200 dark:border-slate-700 p-1 md:p-2 overflow-y-auto relative ",
            "hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors",
            isToday ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'bg-white dark:bg-slate-900'
          )}
        >
          <span className={clsx(
            'text-xs font-bold mb-1 w-6 h-6 flex items-center justify-center rounded-full',
            isToday ? 'bg-primary text-white' : 'text-slate-500 dark:text-slate-400'
          )}
          >
            {day}
          </span>
          <div className="flex flex-col gap-1">
            {dayMembers.map(m => (
              <div key={m.id}
                onClick={(e) => {
                  e.stopPropagation()
                  handleGenerateCertificate(m.id)
                  close()
                }}
                className={clsx(
                  'text-[10px] md:text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200 px-1.5',
                  'py-0.5 rounded border border-blue-200 dark:border-blue-800/50 cursor-pointer hover:bg-blue-200',
                  'dark:hover:bg-blue-800 transition-colors truncate'
                )}
                title={`Click para generar diploma para ${m.name}`}
              >
                <span className="font-bold mr-1">{m.name}</span>
              </div>
            )
            )}
          </div>
        </div>
      );
    }

    return days;
  };
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl w-full h-[85vh] flex flex-col">
      {/* Calendar Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            <button onClick={handlePrevMonth} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded shadow-sm transition-colors text-slate-600 dark:text-slate-300">
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <button onClick={() => { setDirection(1); setCalendarDate(new Date()) }} className="px-3 py-1 text-xs font-bold text-primary hover:underline">Hoy</button>
            <button onClick={handleNextMonth} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded shadow-sm transition-colors text-slate-600 dark:text-slate-300">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
          <motion.h2 className="text-xl font-bold text-slate-900 dark:text-white capitalize flex items-center gap-2"

          >
            <span className="material-symbols-outlined text-primary">calendar_month</span>
            <AnimatePresence mode="wait" >
              <motion.span
                key={`month-${calendarDate.getMonth()}`}
                custom={direction}
                variants={monthHeaderVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
              >
                {calendarDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
              </motion.span>
            </AnimatePresence>
          </motion.h2>
        </div>
        <button onClick={close} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>
      </div>

      {/* Calendar Grid Header */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 shrink-0">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
          <div key={day} className="py-2 text-center text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Body */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${calendarDate.getFullYear()}-${calendarDate.getMonth()}`}
            custom={direction}
            variants={monthVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: 0.25,
              ease: "easeOut",
            }}
            className="grid grid-cols-7 auto-rows-fr min-h-full"
          >
            {renderCalendar()}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex justify-between bg-slate-50 dark:bg-slate-900 shrink-0">
        <span>* Haz click en una etiqueta para ir a generar el diploma.</span>
        <span>Total en este mes: {members.filter(m => {
          const parts = m.sobrietyDate.split('-');
          return (parseInt(parts[1]) - 1) === calendarDate.getMonth();
        }).length}</span>
      </div>
    </div>
  )
}