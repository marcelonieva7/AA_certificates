import { useMemo, useState } from "react";
import { useDebounceCallback } from "usehooks-ts";

import type { Member } from "@/types";
import type { MembersFiltersState, SortMembersConfig } from "@/types/members";
import { Select } from "@/components/ui/form/Select";
import { Input } from "@/components/ui/form/Input";

type MembersFilterProps = {
  members: Member[]
  filters: MembersFiltersState
  filtersActions: {
    setSearchTerm: (value: string) => void;
    setSortConfig: (config: SortMembersConfig) => void;
    setMonth: (month: string) => void;
    setYear: (year: string) => void;
    setCurrentWeek: (isCurrentWeek: boolean) => void;
    resetFilters: () => void;
  }

}

export const MembersFilter: React.FC<MembersFilterProps> = ({ members, filters, filtersActions }) => {
  const [search, setSearch] = useState('')
  const { setSearchTerm, setMonth, setCurrentWeek, setYear, resetFilters } = filtersActions

  const availableYears = useMemo(() => {
    const years = new Set(members.map(m => m.sobrietyDate.split('-')[0]));
    // Remove '0000' if present to handle it separately or at the end
    const yearsArray = Array.from(years).filter(y => y !== '0000').sort().reverse();
    if (years.has('0000')) yearsArray.push('0000');
    return yearsArray;
  }, [members]);

  const filterCurrentMonth = () => {
    setMonth((new Date().getMonth() + 1).toString().padStart(2, '0'));
  };

  const debouncedSearch = useDebounceCallback((search: string) => {
    setSearchTerm(search)
  }, 600)

  const handleSearchChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const search = e.target.value
    setSearch(search)
    debouncedSearch(search)
  }
  const hasActiveFilters = filters.month !== 'all' || filters.year !== 'all' || filters.week || filters.searchTerm !== '';

  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 hide-scrollbar">
          <button
            onClick={() => setCurrentWeek(true)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${filters.week ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
          >
            Esta Semana
          </button>
          <button
            onClick={filterCurrentMonth}
            className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${filters.month === (new Date().getMonth() + 1).toString().padStart(2, '0') && !filters.week ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
          >
            Este Mes
          </button>
<div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
        <Select
          value={filters.month}
          onValueChange={(val) => setMonth(val || 'all')}
          size="sm"
          options={[
            { value: 'all', label: 'Meses' },
            { value: '01', label: 'Enero' },
            { value: '02', label: 'Febrero' },
            { value: '03', label: 'Marzo' },
            { value: '04', label: 'Abril' },
            { value: '05', label: 'Mayo' },
            { value: '06', label: 'Junio' },
            { value: '07', label: 'Julio' },
            { value: '08', label: 'Agosto' },
            { value: '09', label: 'Septiembre' },
            { value: '10', label: 'Octubre' },
            { value: '11', label: 'Noviembre' },
            { value: '12', label: 'Diciembre' },
          ]}
        />
        <Select
          value={filters.year}
          onValueChange={(val) => setYear(val || 'all')}
          size="sm"
          options={[
            { value: 'all', label: 'Años' },
            ...availableYears.map(year => ({
              value: year,
              label: year === '0000' ? 'Sin Año' : year
            }))
          ]}
        />

          {hasActiveFilters && (
            <button onClick={resetFilters} className="ml-2 text-xs text-red-500 font-bold hover:text-red-700 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          )}
        </div>

<div className="w-full md:w-64 relative">
        <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400">search</span>
        <Input
          className="block pl-10 pr-3 py-2 focus:ring-2"
          placeholder="Buscar por nombre..."
          type="text"
          value={search}
          onChange={handleSearchChange}
        />
      </div>
      </div>
    </div>
  )
}