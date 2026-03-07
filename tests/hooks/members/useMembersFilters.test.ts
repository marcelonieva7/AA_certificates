import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { SortMembersConfig } from '@/types/members'

import { useMembersFilters } from '@/hooks/members/useMembersFilters'

describe('useMembersFilters', () => {
  describe('initial state', () => {
    it('should initialize with empty search term', () => {
      const { result } = renderHook(() => useMembersFilters())
      expect(result.current.filters.searchTerm).toBe('')
    })

    it('should initialize with null sort config', () => {
      const { result } = renderHook(() => useMembersFilters())
      expect(result.current.filters.sortConfig).toBeNull()
    })

    it('should initialize with month set to all', () => {
      const { result } = renderHook(() => useMembersFilters())
      expect(result.current.filters.month).toBe('all')
    })

    it('should initialize with year set to all', () => {
      const { result } = renderHook(() => useMembersFilters())
      expect(result.current.filters.year).toBe('all')
    })

    it('should initialize with week set to false', () => {
      const { result } = renderHook(() => useMembersFilters())
      expect(result.current.filters.week).toBe(false)
    })
  })

  describe('setSearchTerm', () => {
    it('should update search term', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setSearchTerm('John')
      })

      expect(result.current.filters.searchTerm).toBe('John')
    })

    it('should update search term to empty string', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setSearchTerm('John')
      })
      expect(result.current.filters.searchTerm).toBe('John')

      act(() => {
        result.current.setSearchTerm('')
      })
      expect(result.current.filters.searchTerm).toBe('')
    })

    it('should handle search term with special characters', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setSearchTerm('John Doe-Smith')
      })

      expect(result.current.filters.searchTerm).toBe('John Doe-Smith')
    })
  })

  describe('setSortConfig', () => {
    it('should update sort config', () => {
      const { result } = renderHook(() => useMembersFilters())
      const config: SortMembersConfig = { key: 'name', direction: 'asc' }

      act(() => {
        result.current.setSortConfig(config)
      })

      expect(result.current.filters.sortConfig).toEqual(config)
    })

    it('should set sort config to null', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setSortConfig({ key: 'name', direction: 'asc' })
      })
      expect(result.current.filters.sortConfig).toEqual({ key: 'name', direction: 'asc' })

      act(() => {
        result.current.setSortConfig(null)
      })
      expect(result.current.filters.sortConfig).toBeNull()
    })

    it('should update sort config with different keys', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setSortConfig({ key: 'sobrietyDate', direction: 'desc' })
      })

      expect(result.current.filters.sortConfig).toEqual({ key: 'sobrietyDate', direction: 'desc' })
    })
  })

  describe('setMonth', () => {
    it('should update month filter', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setMonth('01')
      })

      expect(result.current.filters.month).toBe('01')
    })

    it('should reset week when setting month', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setCurrentWeek(true)
      })
      expect(result.current.filters.week).toBe(true)

      act(() => {
        result.current.setMonth('06')
      })

      expect(result.current.filters.month).toBe('06')
      expect(result.current.filters.week).toBe(false)
    })

    it('should handle different month values', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setMonth('12')
      })
      expect(result.current.filters.month).toBe('12')

      act(() => {
        result.current.setMonth('all')
      })
      expect(result.current.filters.month).toBe('all')
    })
  })

  describe('setYear', () => {
    it('should update year filter', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setYear('2020')
      })

      expect(result.current.filters.year).toBe('2020')
    })

    it('should reset week when setting year', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setCurrentWeek(true)
      })
      expect(result.current.filters.week).toBe(true)

      act(() => {
        result.current.setYear('2023')
      })

      expect(result.current.filters.year).toBe('2023')
      expect(result.current.filters.week).toBe(false)
    })

    it('should handle year set to all', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setYear('2020')
      })
      expect(result.current.filters.year).toBe('2020')

      act(() => {
        result.current.setYear('all')
      })
      expect(result.current.filters.year).toBe('all')
    })
  })

  describe('setCurrentWeek', () => {
    it('should set week filter to true', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setCurrentWeek(true)
      })

      expect(result.current.filters.week).toBe(true)
    })

    it('should set week filter to false', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setCurrentWeek(true)
      })
      expect(result.current.filters.week).toBe(true)

      act(() => {
        result.current.setCurrentWeek(false)
      })
      expect(result.current.filters.week).toBe(false)
    })

    it('should reset month and year when setting current week', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setMonth('06')
        result.current.setYear('2023')
      })
      expect(result.current.filters.month).toBe('06')
      expect(result.current.filters.year).toBe('2023')

      act(() => {
        result.current.setCurrentWeek(true)
      })

      expect(result.current.filters.week).toBe(true)
      expect(result.current.filters.month).toBe('all')
      expect(result.current.filters.year).toBe('all')
    })
  })

  describe('resetFilters', () => {
    it('should reset all filters to initial state', () => {
      const { result } = renderHook(() => useMembersFilters())

      // Set various filters
      act(() => {
        result.current.setSearchTerm('John')
        result.current.setSortConfig({ key: 'name', direction: 'asc' })
        result.current.setMonth('06')
        result.current.setYear('2023')
        result.current.setCurrentWeek(true)
      })

      // Verify filters are set
      expect(result.current.filters.searchTerm).toBe('John')
      expect(result.current.filters.sortConfig).toEqual({ key: 'name', direction: 'asc' })
      expect(result.current.filters.month).toBe('all')
      expect(result.current.filters.year).toBe('all')
      expect(result.current.filters.week).toBe(true)

      // Reset filters
      act(() => {
        result.current.resetFilters()
      })

      // Verify all reset
      expect(result.current.filters.searchTerm).toBe('')
      expect(result.current.filters.sortConfig).toBeNull()
      expect(result.current.filters.month).toBe('all')
      expect(result.current.filters.year).toBe('all')
      expect(result.current.filters.week).toBe(false)
    })

    it('should reset empty filters without error', () => {
      const { result } = renderHook(() => useMembersFilters())

      // Reset already empty filters
      act(() => {
        result.current.resetFilters()
      })

      expect(result.current.filters.searchTerm).toBe('')
      expect(result.current.filters.sortConfig).toBeNull()
      expect(result.current.filters.month).toBe('all')
      expect(result.current.filters.year).toBe('all')
      expect(result.current.filters.week).toBe(false)
    })
  })

  describe('integration', () => {
    it('should maintain independent filter states', () => {
      const { result } = renderHook(() => useMembersFilters())

      // Set search
      act(() => {
        result.current.setSearchTerm('test')
      })
      expect(result.current.filters.searchTerm).toBe('test')

      // Set month (should not affect search)
      act(() => {
        result.current.setMonth('03')
      })
      expect(result.current.filters.searchTerm).toBe('test')
      expect(result.current.filters.month).toBe('03')

      // Set sort
      act(() => {
        result.current.setSortConfig({ key: 'name', direction: 'desc' })
      })
      expect(result.current.filters.searchTerm).toBe('test')
      expect(result.current.filters.month).toBe('03')
      expect(result.current.filters.sortConfig).toEqual({ key: 'name', direction: 'desc' })
    })

    it('should handle multiple sequential updates', () => {
      const { result } = renderHook(() => useMembersFilters())

      act(() => {
        result.current.setSearchTerm('a')
      })
      act(() => {
        result.current.setSearchTerm('ab')
      })
      act(() => {
        result.current.setSearchTerm('abc')
      })

      expect(result.current.filters.searchTerm).toBe('abc')
    })

    it('should return stable function references', () => {
      const { result } = renderHook(() => useMembersFilters())

      const firstSetSearchTerm = result.current.setSearchTerm
      const firstSetMonth = result.current.setMonth
      const firstResetFilters = result.current.resetFilters

      act(() => {
        result.current.setSearchTerm('test')
      })

      expect(result.current.setSearchTerm).toBe(firstSetSearchTerm)
      expect(result.current.setMonth).toBe(firstSetMonth)
      expect(result.current.resetFilters).toBe(firstResetFilters)
    })
  })
})
