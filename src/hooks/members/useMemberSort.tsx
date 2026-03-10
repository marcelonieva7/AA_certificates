import React, { useState, useCallback } from 'react';
import type { SortMembersConfig } from '@/types/members';

type UseMemberSortReturn = {
  sortConfig: SortMembersConfig;
  setSortConfig: (config: SortMembersConfig) => void;
  handleSort: (key: string) => void;
  getSortIcon: (key: string) => React.JSX.Element;
};

type UseMemberSortProps = {
  initialSortConfig?: SortMembersConfig;
};

export const useMemberSort = ({ initialSortConfig }: UseMemberSortProps = {}): UseMemberSortReturn => {
  const [sortConfig, setSortConfigState] = useState<SortMembersConfig>(initialSortConfig || null);

  const setSortConfig = useCallback((config: SortMembersConfig) => {
    setSortConfigState(config);
  }, []);

  const handleSort = useCallback((key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  }, [sortConfig, setSortConfig]);

  const getSortIcon = useCallback((key: string) => {
    if (sortConfig?.key !== key) {
      return (
        <span className="material-symbols-outlined text-[16px] text-slate-300 opacity-0 group-hover:opacity-100">
          unfold_more
        </span>
      );
    }
    return sortConfig.direction === 'asc' ? (
      <span className="material-symbols-outlined text-[16px] text-primary">arrow_upward</span>
    ) : (
      <span className="material-symbols-outlined text-[16px] text-primary">arrow_downward</span>
    );
  }, [sortConfig]);

  return {
    sortConfig,
    setSortConfig,
    handleSort,
    getSortIcon,
  };
};
