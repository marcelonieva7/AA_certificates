import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { SortMembersConfig } from '@/types/members'

import { useMemberSort } from '@/hooks/members/useMemberSort'

describe('useMemberSort', () => {
  describe('initial state', () => {
    it('should initialize with null sort config by default', () => {
      const { result } = renderHook(() => useMemberSort())
      expect(result.current.sortConfig).toBeNull()
    })

    it('should initialize with provided initial sort config', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'asc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))
      expect(result.current.sortConfig).toEqual(initialConfig)
    })
  })

  describe('setSortConfig', () => {
    it('should update sort config', () => {
      const { result } = renderHook(() => useMemberSort())
      const newConfig: SortMembersConfig = { key: 'name', direction: 'asc' }

      act(() => {
        result.current.setSortConfig(newConfig)
      })

      expect(result.current.sortConfig).toEqual(newConfig)
    })

    it('should set sort config to null', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'asc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))

      act(() => {
        result.current.setSortConfig(null)
      })

      expect(result.current.sortConfig).toBeNull()
    })
  })

  describe('handleSort', () => {
    it('should set sort to ascending when clicking unsorted column', () => {
      const { result } = renderHook(() => useMemberSort())

      act(() => {
        result.current.handleSort('name')
      })

      expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'asc' })
    })

    it('should toggle from asc to desc when clicking same column', () => {
      const { result } = renderHook(() => useMemberSort())

      act(() => {
        result.current.handleSort('name')
      })
      expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'asc' })

      act(() => {
        result.current.handleSort('name')
      })
      expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'desc' })
    })

    it('should toggle from desc to asc when clicking same column', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'desc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))

      act(() => {
        result.current.handleSort('name')
      })

      expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'asc' })
    })

    it('should set new column to asc when switching from different column', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'desc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))

      act(() => {
        result.current.handleSort('date')
      })

      expect(result.current.sortConfig).toEqual({ key: 'date', direction: 'asc' })
    })

    it('should handle different field keys', () => {
      const { result } = renderHook(() => useMemberSort())

      act(() => {
        result.current.handleSort('sobrietyDate')
      })

      expect(result.current.sortConfig).toEqual({ key: 'sobrietyDate', direction: 'asc' })
    })
  })

  describe('getSortIcon', () => {
    it('should return unfold_more icon for unsorted column', () => {
      const { result } = renderHook(() => useMemberSort())
      const icon = result.current.getSortIcon('name')
      expect(icon.props.children).toBe('unfold_more')
    })

    it('should return unfold_more with slate-300 color for unsorted column', () => {
      const { result } = renderHook(() => useMemberSort())
      const icon = result.current.getSortIcon('name')
      expect(icon.props.className).toContain('text-slate-300')
    })

    it('should return arrow_upward for ascending sort', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'asc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))
      const icon = result.current.getSortIcon('name')
      expect(icon.props.children).toBe('arrow_upward')
    })

    it('should return arrow_downward for descending sort', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'desc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))
      const icon = result.current.getSortIcon('name')
      expect(icon.props.children).toBe('arrow_downward')
    })

    it('should use primary color for active sort column', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'asc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))
      const icon = result.current.getSortIcon('name')
      expect(icon.props.className).toContain('text-primary')
    })

    it('should return unfold_more for non-active column when another is sorted', () => {
      const initialConfig: SortMembersConfig = { key: 'name', direction: 'asc' }
      const { result } = renderHook(() => useMemberSort({ initialSortConfig: initialConfig }))
      const icon = result.current.getSortIcon('date')
      expect(icon.props.children).toBe('unfold_more')
    })

    it('should handle different column keys independently', () => {
      const { result } = renderHook(() => useMemberSort())

      act(() => {
        result.current.handleSort('name')
      })

      expect(result.current.getSortIcon('name').props.children).toBe('arrow_upward')
      expect(result.current.getSortIcon('date').props.children).toBe('unfold_more')
      expect(result.current.getSortIcon('status').props.children).toBe('unfold_more')
    })
  })

  describe('integration', () => {
    it('should maintain consistent state across operations', () => {
      const { result } = renderHook(() => useMemberSort())

      act(() => {
        result.current.handleSort('name')
      })
      expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'asc' })

      act(() => {
        result.current.handleSort('name')
      })
      expect(result.current.sortConfig).toEqual({ key: 'name', direction: 'desc' })

      act(() => {
        result.current.handleSort('sobrietyDate')
      })
      expect(result.current.sortConfig).toEqual({ key: 'sobrietyDate', direction: 'asc' })

      act(() => {
        result.current.setSortConfig({ key: 'status', direction: 'desc' })
      })
      expect(result.current.sortConfig).toEqual({ key: 'status', direction: 'desc' })
    })

    it('should return stable setSortConfig reference', () => {
      const { result } = renderHook(() => useMemberSort())

      const firstSetSortConfig = result.current.setSortConfig
      // const firstGetSortIcon = result.current.getSortIcon

      act(() => {
        result.current.handleSort('name')
      })

      // setSortConfig has empty deps, should be stable
      expect(result.current.setSortConfig).toBe(firstSetSortConfig)
      // getSortIcon has [sortConfig] deps, will change when sort changes
      // handleSort also has [sortConfig, setSortConfig] deps
    })
  })
})
