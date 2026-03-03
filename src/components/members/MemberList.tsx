import { useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { MemberSave } from '@/components/members/MemberSave';
import { useMemberSort } from '@/hooks/members/useMemberSort';
import { useModal } from '@/hooks/useModal';
import { useToast } from '@/hooks/useToast';
import { formatDisplayDate } from '@/utils';

import type { Member } from '@/types';
import type { SortMembersConfig } from '@/types/members';

// ============================================================================
// Types
// ============================================================================

type MemberListProps = {
  membersActions: {
    updateMember: (member: Member) => Promise<void>;
    deleteMember: (id: number) => Promise<void>;
  }
  processedMembers: Member[]
  handleGenerateCertificate: (memberId: number) => void
  onSortChange?: (config: SortMembersConfig) => void;
}

// ============================================================================
// Utility Functions (extracted for reuse in sub-components)
// ============================================================================

const calculateTime = (dateStr: string): string => {
  if (dateStr.startsWith('0000')) {
    return 'Aniversario';
  }
  const start = new Date(dateStr);
  const now = new Date();
  const diff = new Date(now.getTime() - start.getTime());
  const years = diff.getUTCFullYear() - 1970;
  return years > 0 ? `${years} Años` : 'Reciente';
};

const getInitials = (name: string): string => {
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};

const membersListVariants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: { opacity: 1, scale: 1 }
};

// ============================================================================
// Compound Component: MemberList.Cell
// ============================================================================

type CellProps = {
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

const Cell: React.FC<CellProps> = ({ children, className = '', align = 'left' }) => {
  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  };
  
  return (
    <td className={`p-4 ${alignClasses[align]} ${className}`}>
      {children}
    </td>
  );
};

// ============================================================================
// Compound Component: MemberList.Actions
// ============================================================================

type ActionsProps = {
  member: Member;
  onGenerateCertificate: (memberId: number) => void;
  onOpenEdit: (member: Member) => void;
  onConfirmDelete: (id: number) => void;
};

const Actions: React.FC<ActionsProps> = ({
  member,
  onGenerateCertificate,
  onOpenEdit,
  onConfirmDelete
}) => {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        onClick={() => member.id && onGenerateCertificate(member.id)}
        className="p-2 text-slate-500 hover:text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
        title="Generar Diploma"
      >
        <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
      </button>
      <button
        onClick={() => onOpenEdit(member)}
        className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
        title="Editar Miembro"
      >
        <span className="material-symbols-outlined text-[20px]">edit</span>
      </button>
      <button
        onClick={() => onConfirmDelete(member.id)}
        className="p-2 text-slate-500 hover:text-red-600 bg-transparent hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
        title="Eliminar Miembro"
      >
        <span className="material-symbols-outlined text-[20px]">delete</span>
      </button>
    </div>
  );
};

// ============================================================================
// Compound Component: MemberList.Row
// ============================================================================

type RowProps = {
  member: Member;
  index: number;
  onGenerateCertificate: (memberId: number) => void;
  onOpenEdit: (member: Member) => void;
  onConfirmDelete: (id: number) => void;
};

const Row: React.FC<RowProps> = ({
  member,
  index,
  onGenerateCertificate,
  onOpenEdit,
  onConfirmDelete
}) => {
  return (
    <motion.tr
      layout
      key={member.id}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 * index }}
      className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
    >
      <Cell>
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
            {getInitials(member.name)}
          </div>
          <div>
            <p className="font-medium text-slate-900 dark:text-white">{member.name}</p>
            <p className="text-xs text-slate-500">ID: #{member.id}</p>
          </div>
        </div>
      </Cell>
      <Cell>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-slate-400">calendar_today</span>
          {formatDisplayDate(member.sobrietyDate)}
        </div>
      </Cell>
      <Cell>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${member.sobrietyDate.startsWith('0000') ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'}`}>
          {calculateTime(member.sobrietyDate)}
        </span>
      </Cell>
      <Cell align="right">
        <Actions
          member={member}
          onGenerateCertificate={onGenerateCertificate}
          onOpenEdit={onOpenEdit}
          onConfirmDelete={onConfirmDelete}
        />
      </Cell>
    </motion.tr>
  );
};

// ============================================================================
// Compound Component: MemberList.Table
// ============================================================================

type TableProps = {
  processedMembers: Member[];
  sortConfig: SortMembersConfig;
  handleSort: (key: string) => void;
  getSortIcon: (key: string) => React.ReactNode;
  onGenerateCertificate: (memberId: number) => void;
  onOpenEdit: (member: Member) => void;
  onConfirmDelete: (id: number) => void;
};

const Table: React.FC<TableProps> = ({
  processedMembers,
  sortConfig: _sortConfig,
  handleSort,
  getSortIcon,
  onGenerateCertificate,
  onOpenEdit,
  onConfirmDelete
}) => {
  return (
    <motion.table className="w-full text-left border-collapse min-w-175"
      key='members-table'
      variants={membersListVariants}
      initial='hidden'
      animate='visible'
      exit='hidden'
      transition={{
        duration: 0.4,
        ease: 'easeOut',
      }}
    >
      <thead>
        <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
          <th
            className="p-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group select-none"
            onClick={() => handleSort('name')}
          >
            <div className="flex items-center gap-1">
              Miembro {getSortIcon('name')}
            </div>
          </th>
          <th
            className="p-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group select-none"
            onClick={() => handleSort('sobrietyDate')}
          >
            <div className="flex items-center gap-1">
              Fecha Sobriedad {getSortIcon('sobrietyDate')}
            </div>
          </th>
          <th
            className="p-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group select-none"
            onClick={() => handleSort('sobrietyDate')}
          >
            <div className="flex items-center gap-1">
              Tiempo {getSortIcon('sobrietyDate')}
            </div>
          </th>
          <th className="p-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 text-right">Acciones</th>
        </tr>
      </thead>
      <tbody
        className="divide-y divide-slate-100 dark:divide-slate-800"
      >
        <AnimatePresence initial>
          {processedMembers.map((member, idx) => (
            <Row
              key={member.id}
              member={member}
              index={idx}
              onGenerateCertificate={onGenerateCertificate}
              onOpenEdit={onOpenEdit}
              onConfirmDelete={onConfirmDelete}
            />
          ))}
        </AnimatePresence>
      </tbody>
    </motion.table>
  );
};

// ============================================================================
// Main Component: MemberList (Container)
// ============================================================================

// Create a custom type that includes the compound components
interface MemberListComponent extends React.FC<MemberListProps> {
  Cell: typeof Cell;
  Row: typeof Row;
  Actions: typeof Actions;
  Table: typeof Table;
}

export const MemberList: MemberListComponent = ({
  membersActions,
  processedMembers,
  handleGenerateCertificate,
  onSortChange
}) => {
  const toast = useToast()
  const modal = useModal()
  const { handleSort, getSortIcon, sortConfig: tableSortConfig } = useMemberSort()

  // Wrap handleSort to also call onSortChange for filter state update
  const handleSortWithFilterUpdate = useCallback((key: string) => {
    handleSort(key);
    // Determine the new sort direction based on current state
    const direction = tableSortConfig?.key === key && tableSortConfig.direction === 'asc' ? 'desc' : 'asc';
    onSortChange?.({ key, direction });
  }, [handleSort, tableSortConfig, onSortChange]);

  const handleOpenEdit = (member: Member) => {
    modal.open({
      content: ({ close }) => <MemberSave close={close} mode='edit' member={member} updateMember={membersActions.updateMember} />,
      closeOnBackdrop: false
    })
  };

  const handleConfirmDelete = (id: number) => {
    modal.open({
      onConfirm: async () => {
        await membersActions.deleteMember(id);
        toast.success("Miembro eliminado");
      },
      title: '¿Eliminar Miembro?',
      description: 'Esta acción no se puede deshacer. Se borrarán todos los datos asociados.',
      confirmText: 'Si, eliminar',
      variant: 'danger',
      closeOnBackdrop: false
    })
  };

  const renderEmptyState = () => (
    <motion.div
      className="flex justify-center"
      key='members-empty-msg'
      variants={membersListVariants}
      initial='hidden'
      animate='visible'
      exit='hidden'
      transition={{
        duration: 0.4,
        ease: 'easeOut'
      }}
    >
      <div className="py-8 text-slate-500 italic">
        No se encontraron miembros.
      </div>
    </motion.div>
  );

  const renderMobileCard = (member: Member, idx: number) => (
    <motion.div
      key={member.id}
      className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3"
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{
        duration: 0.2,
        delay: (idx + 2) * 0.12,
      }}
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
        <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${member.sobrietyDate.startsWith('0000') ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'}`}>
          {calculateTime(member.sobrietyDate)}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
        <span className="material-symbols-outlined text-[18px] text-slate-400">calendar_today</span>
        <span>{formatDisplayDate(member.sobrietyDate)}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-1">
        <button
          onClick={() => member.id && handleGenerateCertificate(member.id)}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-blue-50 dark:bg-blue-900/10 text-primary hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] mb-1">workspace_premium</span>
          <span className="text-[10px] font-bold">Diploma</span>
        </button>
        <button
          onClick={() => handleOpenEdit(member)}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-amber-50 dark:bg-amber-900/10 text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] mb-1">edit</span>
          <span className="text-[10px] font-bold">Editar</span>
        </button>
        <button
          onClick={() => member.id && handleConfirmDelete(member.id)}
          className="flex flex-col items-center justify-center p-2 rounded-lg bg-red-50 dark:bg-red-900/10 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] mb-1">delete</span>
          <span className="text-[10px] font-bold">Eliminar</span>
        </button>
      </div>
    </motion.div>
  );

  return (
    <>
      {/* Desktop & Table View */}
      <motion.div
        className="relative no-scrollbar hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
      >
        <AnimatePresence mode='wait'>
          {processedMembers.length !== 0 ? (
            <Table
              processedMembers={processedMembers}
              sortConfig={tableSortConfig}
              handleSort={handleSortWithFilterUpdate}
              getSortIcon={getSortIcon}
              onGenerateCertificate={handleGenerateCertificate}
              onOpenEdit={handleOpenEdit}
              onConfirmDelete={handleConfirmDelete}
            />
          ) : (
            renderEmptyState()
          )}
        </AnimatePresence>

      </motion.div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        <AnimatePresence initial={true}>
          {processedMembers.length === 0 ? (
            <motion.div
              key='members-empty-msg'
              className="p-8 text-center text-slate-500 italic bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              No se encontraron miembros con los filtros actuales.
            </motion.div>
          ) : (
            processedMembers.map((member, idx) => renderMobileCard(member, idx))
          )}
        </AnimatePresence>
      </div>
    </>
  )
};

// ============================================================================
// Compound Component Exports
// ============================================================================

MemberList.Cell = Cell;
MemberList.Row = Row;
MemberList.Actions = Actions;
MemberList.Table = Table;
