import {vi} from 'vitest'

export function useMemberSort() {
  return {
    sortConfig: null,
    handleSort: vi.fn(),
    getSortIcon: vi.fn(() => null)
  }
}
