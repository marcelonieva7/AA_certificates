import { motion } from 'motion/react';
import React from 'react';

import { Avatar } from '@/components/ui/data-display';
import { Menu } from '@/components/ui/overlay';
import { AnniversaryBadge } from './AnniversaryBadge';
import { formatDisplayDate } from '@/utils';

import type { Member } from '@/types';

interface MemberCardProps {
  member: Member;
  variant?: 'default' | 'compact';
  onGenerateCertificate?: (memberId: number) => void;
  onEdit?: (member: Member) => void;
  onDelete?: (memberId: number) => void;
  className?: string;
}

const getInitials = (name: string): string => {
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

// ============================================================================
// MemberCard.Actions - Menu with generate/edit/delete actions
// ============================================================================

interface ActionsProps {
  member: Member;
  onGenerateCertificate?: (memberId: number) => void;
  onEdit?: (member: Member) => void;
  onDelete?: (memberId: number) => void;
}

const Actions: React.FC<ActionsProps> = ({
  member,
  onGenerateCertificate,
  onEdit,
  onDelete
}) => {
  const menuItems = [
    {
      label: 'Generar Diploma',
      icon: <span className="material-symbols-outlined text-[18px]">workspace_premium</span>,
      onClick: () => member.id && onGenerateCertificate?.(member.id),
    },
    { label: '', separator: true },
    {
      label: 'Editar Miembro',
      icon: <span className="material-symbols-outlined text-[18px]">edit</span>,
      onClick: () => onEdit?.(member),
    },
    {
      label: 'Eliminar Miembro',
      icon: <span className="material-symbols-outlined text-[18px]">delete</span>,
      onClick: () => member.id && onDelete?.(member.id),
    },
  ];

  return (
    <Menu
      trigger={
        <div className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
          <span className="material-symbols-outlined text-[20px]">more_vert</span>
        </div>
      }
      items={menuItems}
    />
  );
};

// ============================================================================
// MemberCard - Main Component
// ============================================================================

export const MemberCard: React.FC<MemberCardProps> = ({
  member,
  variant = 'default',
  onGenerateCertificate,
  onEdit,
  onDelete,
  className
}) => {
  const isCompact = variant === 'compact';

  if (isCompact) {
    return (
      <motion.div
        layout
        className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3"
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              {getInitials(member.name)}
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white leading-tight">{member.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">ID: #{member.id}</p>
            </div>
          </div>
          <AnniversaryBadge sobrietyDate={member.sobrietyDate} />
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
          <span className="material-symbols-outlined text-[18px] text-slate-400">calendar_today</span>
          <span>{formatDisplayDate(member.sobrietyDate)}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-1">
          <button
            onClick={() => member.id && onGenerateCertificate?.(member.id)}
            className="flex flex-col items-center justify-center p-2 rounded-lg bg-blue-50 dark:bg-blue-900/10 text-primary hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] mb-1">workspace_premium</span>
            <span className="text-[10px] font-bold">Diploma</span>
          </button>
          <button
            onClick={() => onEdit?.(member)}
            className="flex flex-col items-center justify-center p-2 rounded-lg bg-amber-50 dark:bg-amber-900/10 text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] mb-1">edit</span>
            <span className="text-[10px] font-bold">Editar</span>
          </button>
          <button
            onClick={() => member.id && onDelete?.(member.id)}
            className="flex flex-col items-center justify-center p-2 rounded-lg bg-red-50 dark:bg-red-900/10 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] mb-1">delete</span>
            <span className="text-[10px] font-bold">Eliminar</span>
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <Avatar fallback={member.name} size="md" />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-900 dark:text-white truncate">{member.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="material-symbols-outlined text-[14px] text-slate-400">calendar_today</span>
          <span className="text-sm text-slate-500">{formatDisplayDate(member.sobrietyDate)}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <AnniversaryBadge sobrietyDate={member.sobrietyDate} />
        <Actions
          member={member}
          onGenerateCertificate={onGenerateCertificate}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};

type MemberCardComponent = typeof MemberCard & {
  Actions: typeof Actions;
};

(MemberCard as MemberCardComponent).Actions = Actions;

export default MemberCard;