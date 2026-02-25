import { useReducer, useCallback } from 'react';

import { initialMembersFiltersState, membersFiltersReducer } from '@/reducers/members/filtersReducer';

import type { SortMembersConfig } from '@/types/members';

export function useMembersFilters() {
  const [state, dispatch] = useReducer(
    membersFiltersReducer,
    initialMembersFiltersState
  );

  const setSearchTerm = useCallback(
    (value: string) =>
      dispatch({ type: 'SET_SEARCH', payload: value }),
    []
  );

  const setSortConfig = useCallback(
    (config: SortMembersConfig) =>
      dispatch({ type: 'SET_SORT', payload: config }),
    []
  );

  const setMonth = useCallback(
    (month: string) =>
      dispatch({ type: 'SET_MONTH', payload: month }),
    []
  );

  const setYear = useCallback(
    (year: string) =>
      dispatch({ type: 'SET_YEAR', payload: year }),
    []
  );

  const setCurrentWeek = useCallback(
    (isCurrentWeek: boolean) => dispatch({ type: 'SET_CURRENT_WEEK', payload: isCurrentWeek }),
    []
  );

  const resetFilters = useCallback(
    () => dispatch({ type: 'RESET_FILTERS' }),
    []
  );

  return {
    // state
    filters: state,

    // actions
    setSearchTerm,
    setSortConfig,
    setMonth,
    setYear,
    setCurrentWeek,
    resetFilters,
  };
}
