import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { Member } from '@/types'
import type { MembersFiltersState } from '@/types/members'

import { useFilteredMembers } from '@/hooks/members/useFilteredMembers'

describe('useFilteredMembers', () => {
  const mockMembers: Member[] = [
    { id: 1, name: 'Alice Anderson', sobrietyDate: '2020-03-15' },
    { id: 2, name: 'Bob Brown', sobrietyDate: '2019-06-20' },
    { id: 3, name: 'Charlie Clark', sobrietyDate: '2021-03-10' },
    { id: 4, name: 'Diana Davis', sobrietyDate: '2020-12-25' },
    { id: 5, name: 'Eve Evans', sobrietyDate: '2018-01-01' },
  ]

  const defaultFilters: MembersFiltersState = {
    searchTerm: '',
    sortConfig: null,
    month: 'all',
    year: 'all',
    week: false,
  }

  describe('filtering', () => {
    it('should return all members when no filters applied', () => {
      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, defaultFilters)
      )

      expect(result.current).toHaveLength(5)
      expect(result.current).toEqual(mockMembers)
    })

    it('should filter by search term (case insensitive)', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'alice',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('Alice Anderson')
    })

    it('should filter by search term (partial match)', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'li',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toHaveLength(2)
      expect(result.current.map(m => m.name)).toContain('Alice Anderson')
      expect(result.current.map(m => m.name)).toContain('Charlie Clark')
    })

    it('should return empty array when search term matches no one', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'xyz',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toEqual([])
    })

    it('should filter by month', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        month: '03',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toHaveLength(2)
      expect(result.current.map(m => m.name)).toContain('Alice Anderson')
      expect(result.current.map(m => m.name)).toContain('Charlie Clark')
    })

    it('should filter by year', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        year: '2020',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toHaveLength(2)
      expect(result.current.map(m => m.name)).toContain('Alice Anderson')
      expect(result.current.map(m => m.name)).toContain('Diana Davis')
    })

    it('should filter by month and year together', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        month: '03',
        year: '2020',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('Alice Anderson')
    })

    it('should combine search and month filters', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'a',
        month: '03',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      // Members with 'a' in name AND month 03
      expect(result.current).toHaveLength(2)
      expect(result.current.map(m => m.name)).toContain('Alice Anderson')
      expect(result.current.map(m => m.name)).toContain('Charlie Clark')
    })
  })

  describe('sorting', () => {
    it('should sort by name ascending', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        sortConfig: { key: 'name', direction: 'asc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      const names = result.current.map(m => m.name)
      expect(names).toEqual([
        'Alice Anderson',
        'Bob Brown',
        'Charlie Clark',
        'Diana Davis',
        'Eve Evans',
      ])
    })

    it('should sort by name descending', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        sortConfig: { key: 'name', direction: 'desc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      const names = result.current.map(m => m.name)
      expect(names).toEqual([
        'Eve Evans',
        'Diana Davis',
        'Charlie Clark',
        'Bob Brown',
        'Alice Anderson',
      ])
    })

    it('should sort by sobrietyDate ascending', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        sortConfig: { key: 'sobrietyDate', direction: 'asc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      const dates = result.current.map(m => m.sobrietyDate)
      expect(dates).toEqual([
        '2018-01-01',
        '2019-06-20',
        '2020-03-15',
        '2020-12-25',
        '2021-03-10',
      ])
    })

    it('should sort by sobrietyDate descending', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        sortConfig: { key: 'sobrietyDate', direction: 'desc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      const dates = result.current.map(m => m.sobrietyDate)
      expect(dates).toEqual([
        '2021-03-10',
        '2020-12-25',
        '2020-03-15',
        '2019-06-20',
        '2018-01-01',
      ])
    })

    it('should not sort when sortConfig is null', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        sortConfig: null,
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toEqual(mockMembers)
    })
  })

  describe('combined filtering and sorting', () => {
    it('should filter then sort results', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'a',
        sortConfig: { key: 'name', direction: 'desc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      // Members with 'a' in name, sorted desc: Diana, Charlie, Alice, Eve
      const names = result.current.map(m => m.name)
      expect(names).toEqual([
        'Eve Evans',
        'Diana Davis',
        'Charlie Clark',
        'Alice Anderson',
      ])
    })

    it('should handle filtered results with month and sort', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        month: '03',
        sortConfig: { key: 'sobrietyDate', direction: 'asc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      // Month 03 members: Alice (2020-03-15), Charlie (2021-03-10)
      // Sorted by date asc: Alice, Charlie
      expect(result.current).toHaveLength(2)
      expect(result.current[0].name).toBe('Alice Anderson')
      expect(result.current[1].name).toBe('Charlie Clark')
    })

    it('should handle complex filter combination', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'a',
        year: '2020',
        sortConfig: { key: 'name', direction: 'asc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      // Members with 'a' AND year 2020: Alice, Diana
      // Sorted asc: Alice, Diana
      expect(result.current).toHaveLength(2)
      expect(result.current[0].name).toBe('Alice Anderson')
      expect(result.current[1].name).toBe('Diana Davis')
    })
  })

  describe('empty results', () => {
    it('should return empty array for empty members list', () => {
      const { result } = renderHook(() =>
        useFilteredMembers([], defaultFilters)
      )

      expect(result.current).toEqual([])
    })

    it('should return empty array when all members filtered out', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'xyz123',
        month: '12',
        sortConfig: { key: 'name', direction: 'asc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toEqual([])
    })

    it('should handle month filter with no matches', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        month: '07',
        sortConfig: { key: 'name', direction: 'asc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toEqual([])
    })

    it('should handle year filter with no matches', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        year: '2025',
        sortConfig: { key: 'sobrietyDate', direction: 'desc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toEqual([])
    })
  })

  describe('memoization', () => {
    it('should return same reference when inputs unchanged', () => {
      const { result, rerender } = renderHook(
        ({ members, filters }) => useFilteredMembers(members, filters),
        {
          initialProps: {
            members: mockMembers,
            filters: defaultFilters,
          },
        }
      )

      const firstResult = result.current

      rerender({ members: mockMembers, filters: defaultFilters })

      // Should be same reference due to useMemo
      expect(result.current).toBe(firstResult)
    })

    it('should return new reference when members change', () => {
      const { result, rerender } = renderHook(
        ({ members, filters }) => useFilteredMembers(members, filters),
        {
          initialProps: {
            members: mockMembers,
            filters: defaultFilters,
          },
        }
      )

      const firstResult = result.current

      const newMembers = [...mockMembers, { id: 6, name: 'Frank', sobrietyDate: '2022-01-01' }]
      rerender({ members: newMembers, filters: defaultFilters })

      expect(result.current).not.toBe(firstResult)
      expect(result.current).toHaveLength(6)
    })

    it('should return new reference when filters change', () => {
      const { result, rerender } = renderHook(
        ({ members, filters }) => useFilteredMembers(members, filters),
        {
          initialProps: {
            members: mockMembers,
            filters: defaultFilters,
          },
        }
      )

      const firstResult = result.current

      const newFilters = { ...defaultFilters, searchTerm: 'test' }
      rerender({ members: mockMembers, filters: newFilters })

      expect(result.current).not.toBe(firstResult)
    })
  })

  describe('edge cases', () => {
    it('should handle members with special characters in names', () => {
      const specialMembers: Member[] = [
        { id: 1, name: 'José García', sobrietyDate: '2020-01-01' },
        { id: 2, name: 'Niño', sobrietyDate: '2020-02-01' },
      ]
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'josé',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(specialMembers, filters)
      )

      // Note: This may depend on exact string matching behavior
      expect(result.current).toHaveLength(1)
    })

    it('should handle case insensitive search', () => {
      const filters: MembersFiltersState = {
        ...defaultFilters,
        searchTerm: 'ALICE',
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('Alice Anderson')
    })

    it('should preserve original members array immutability', () => {
      const originalMembers = [...mockMembers]
      const filters: MembersFiltersState = {
        ...defaultFilters,
        sortConfig: { key: 'name', direction: 'desc' },
      }

      const { result } = renderHook(() =>
        useFilteredMembers(mockMembers, filters)
      )

      // Original array should not be modified
      expect(mockMembers).toEqual(originalMembers)
      // Result should be sorted differently
      expect(result.current[0].name).toBe('Eve Evans')
    })
  })
})
