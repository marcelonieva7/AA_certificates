export type MemberLocationState = {
  addMember?: boolean;
  calendar?: boolean;
  selectedMemberId?: number;
} | null

export type SortMembersConfig = {
  key: string;
  direction: "asc" | "desc";
} | null

export type MembersFiltersState = {
  searchTerm: string;
  sortConfig: SortMembersConfig;
  month: string;
  year: string;
  week: boolean;
};

export type MembersFiltersAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_SORT'; payload: SortMembersConfig }
  | { type: 'SET_MONTH'; payload: string }
  | { type: 'SET_YEAR'; payload: string }
  | { type: 'SET_CURRENT_WEEK', payload: boolean }
  | { type: 'RESET_FILTERS' };