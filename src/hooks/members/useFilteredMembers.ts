import type { Member } from "@/types";
import type { MembersFiltersState } from "@/types/members";
import { useMemo } from "react";

export const useFilteredMembers = (members: Member[], filtersState: MembersFiltersState) => {
  const filterMembers = useMemo(() => {
    const { month, searchTerm, sortConfig, week, year } = filtersState
    let data = [...members];

    // 1. Search Filter
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      data = data.filter(m =>
        m.name.toLowerCase().includes(lowerTerm)
      );
    }

    // 2. Date Filters
    if (week) {
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      data = data.filter(m => {
        const parts = m.sobrietyDate.split('-');
        const mMonth = parseInt(parts[1]) - 1;
        const mDay = parseInt(parts[2]);

        // Create anniversary date for the *current year* to check against this week
        const anniversaryThisYear = new Date(now.getFullYear(), mMonth, mDay);
        return anniversaryThisYear >= startOfWeek && anniversaryThisYear <= endOfWeek;
      });
    } else {
      if (month !== 'all') {
        data = data.filter(m => m.sobrietyDate.split('-')[1] === month);
      }
      if (year !== 'all') {
        data = data.filter(m => m.sobrietyDate.split('-')[0] === year);
      }
    }

    // 3. Sorting
    if (sortConfig) {
      data.sort((a, b) => {
        if (sortConfig.key === 'name') {
          const nameA = a.name.toLowerCase();
          const nameB = b.name.toLowerCase();
          if (nameA < nameB) return sortConfig.direction === 'asc' ? -1 : 1;
          if (nameA > nameB) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        }
        if (sortConfig.key === 'sobrietyDate') {
          const dateA = a.sobrietyDate.startsWith('0000') ? '0000-01-01' : a.sobrietyDate;
          const dateB = b.sobrietyDate.startsWith('0000') ? '0000-01-01' : b.sobrietyDate;
          if (dateA < dateB) return sortConfig.direction === 'asc' ? -1 : 1;
          if (dateA > dateB) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        }
        return 0;
      });
    }

    return data;
  }, [members, filtersState]);

  return filterMembers
}