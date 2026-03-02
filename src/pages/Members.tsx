import React, { useCallback, useEffect } from 'react';
import { useLocation, useNavigate, type Location } from 'react-router-dom';

import { MemberCalendar } from '@/components/members/MemberCalendar';
import { MemberList } from '@/components/members/MemberList';
import { MemberSave } from '@/components/members/MemberSave';
import { MembersFilter } from '@/components/members/MembersFilter';
import { useFilteredMembers } from '@/hooks/members/useFilteredMembers';
import { useMembers } from '@/hooks/members/useMembers';
import { useMembersFilters } from '@/hooks/members/useMembersFilters';
import { useModal } from '@/hooks/useModal';

import type { MemberLocationState } from '@/types/members';

const Members: React.FC = () => {
    const navigate = useNavigate();
    const { state: locationState }: Location<MemberLocationState> = useLocation()
    const { members, loading, error, ...membersActions } = useMembers()
    const { filters, ...filtersActions } = useMembersFilters();
    const filteredMembers = useFilteredMembers(members, filters)
    const modal = useModal()

    const handleGenerateCertificate = useCallback((memberId: number) => {
        navigate('/certificates', { state: { selectedMemberId: memberId } });
    }, [navigate])

    useEffect(() => {
        const to = setTimeout(() => {
            if (locationState?.addMember) {
                modal.open({
                    content: ({ close }) => <MemberSave mode='add' close={close} addMember={membersActions.addMember} />,
                    closeOnBackdrop: false
                })
                return
            }
            if (locationState?.calendar) {
                modal.open({
                    content: ({ close }) => <MemberCalendar
                        handleGenerateCertificate={handleGenerateCertificate}
                        close={close}
                        members={members}
                    />,
                    size: 'lg'
                })
            }
        }, 300);

        return () => clearTimeout(to)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const handleOpenAdd = () => {
        modal.open({
            content: ({ close }) => <MemberSave mode='add' close={close} addMember={membersActions.addMember} />,
            closeOnBackdrop: false
        })
    };

    const handleShowCalendar = () => {
        modal.open({
            content: ({ close }) => <MemberCalendar handleGenerateCertificate={handleGenerateCertificate} close={close} members={members} />,
            size: 'lg'
        })
    }

    if (error) return (<h1>Error: {error.message}</h1>)

    if (loading) return (
        <div className='flex justify-center items-center h-full'>
            <div className='animate-ping rounded-full h-20 w-20 bg-primary'></div>
        </div>)

    return (
        <div className="px-4 md:px-8 py-8 flex flex-col gap-6 max-w-300 mx-auto w-full">
            <div className="flex flex-wrap justify-between items-end gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex flex-col gap-2">
                    <h1 className="text-slate-900 dark:text-white text-3xl font-black leading-tight tracking-tight">Gestión de Miembros</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-base font-normal">Administra la lista de miembros.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <button onClick={handleShowCalendar} className="flex-1 md:flex-none bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 rounded-lg h-10 px-4 text-sm font-medium shadow-sm transition-colors">
                        <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                        <span className="hidden md:inline">Ver</span> Calendario
                    </button>
                    <button onClick={handleOpenAdd} className="flex-1 md:flex-none bg-primary hover:bg-[color-mix(in_srgb,var(--color-primary),black_15%)] text-white flex items-center justify-center gap-2 rounded-lg h-10 px-6 text-sm font-bold shadow-sm">
                        <span className="material-symbols-outlined text-[20px]">person_add</span>
                        <span className="hidden md:inline">Añadir</span> Miembro
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-primary rounded-lg">
                        <span className="material-symbols-outlined">group</span>
                    </div>
                    <div>
                        <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Total Miembros</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">{members.length}</p>
                    </div>
                </div>
            </div>

            <MembersFilter
                filters={filters}
                filtersActions={filtersActions}
                members={members}
            />

            <MemberList
                processedMembers={filteredMembers}
                setSortConfig={filtersActions.setSortConfig}
                sortConfig={filters.sortConfig}
                membersActions={membersActions}
                handleGenerateCertificate={handleGenerateCertificate}
            />
        </div>
    );
};

export default Members;