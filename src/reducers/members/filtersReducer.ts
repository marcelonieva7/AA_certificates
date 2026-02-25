import type { MembersFiltersAction, MembersFiltersState } from "@/types/members";

export const initialMembersFiltersState: MembersFiltersState = {
  searchTerm: '',
  sortConfig: null,
  month: 'all',
  year: 'all',
  week: false,
};

export function membersFiltersReducer(
  state: MembersFiltersState,
  action: MembersFiltersAction
): MembersFiltersState {
  switch (action.type) {
    case 'SET_SEARCH':
      return {
        ...state,
        searchTerm: action.payload,
      };

    case 'SET_SORT':
      return {
        ...state,
        sortConfig: action.payload,
      };

    case 'SET_MONTH':
      return {
        ...state,
        month: action.payload,
        week: false
      };

    case 'SET_YEAR':
      return {
        ...state,
        year: action.payload,
        week: false,
      };

    case 'SET_CURRENT_WEEK':
      return {
        ...state,
        week: action.payload,
        month: 'all',
        year: 'all',
      };

    case 'RESET_FILTERS':
      return {
        searchTerm: '',
        sortConfig: null,
        month: 'all',
        year: 'all',
        week: false,
      };

    default:
      return state;
  }
}
