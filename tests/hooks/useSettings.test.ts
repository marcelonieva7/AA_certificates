import { describe, it, expect } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import React from 'react'
import { DBContext } from '@/context/db-context'
import { useSetting } from '@/hooks/useSettings'

describe('useSetting', () => {
  // Mock database - minimal mock for DBContext
  const mockDB = {} as IDBDatabase

  const createWrapper = () => {
    return ({ children }: { children: React.ReactNode }) => {
      return React.createElement(DBContext.Provider, {
        value: { db: mockDB },
        children,
      })
    }
  }

  describe('initialization', () => {
    it('returns loading state initially', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      // Initially loading should be true
      expect(result.current[2].loading).toBe(true)
    })

    it('returns undefined value initially', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      // First element starts as undefined before loading completes
      expect(result.current[0]).toBeUndefined()
    })
  })

  describe('return structure', () => {
    it('returns a tuple with 4 elements', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      expect(result.current).toHaveLength(4)
    })

    it('returns value as first element (initially undefined)', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      expect(Array.isArray(result.current)).toBe(true)
      // First element is the value - initially undefined until DB loads
      expect(result.current[0]).toBeUndefined()
    })

    it('returns setSetting function as second element', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => expect(result.current[2].loading).toBe(false))

      expect(typeof result.current[1]).toBe('function')
    })

    it('returns metadata object as third element', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => expect(result.current[2].loading).toBe(false))

      expect(result.current[2]).toHaveProperty('loading')
      expect(result.current[2]).toHaveProperty('error')
    })

    it('returns refreshData function as fourth element', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => expect(result.current[2].loading).toBe(false))

      expect(typeof result.current[3]).toBe('function')
    })
  })

  describe('setSetting function', () => {
    it('is a function', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => expect(result.current[2].loading).toBe(false))

      expect(typeof result.current[1]).toBe('function')
    })
  })

  describe('refreshData function', () => {
    it('is a function', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => expect(result.current[2].loading).toBe(false))

      expect(typeof result.current[3]).toBe('function')
    })
  })

  describe('loading lifecycle', () => {
    it('starts with loading true', () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      expect(result.current[2].loading).toBe(true)
    })

    it('eventually sets loading to false', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current[2].loading).toBe(false)
      })
    })
  })

  describe('error handling', () => {
    it('error starts as null', () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      expect(result.current[2].error).toBeNull()
    })
  })

  describe('metadata properties', () => {
    it('has loading boolean property', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      expect(typeof result.current[2].loading).toBe('boolean')
    })

    it('has error property', async () => {
      const { result } = renderHook(() => useSetting('groupName'), {
        wrapper: createWrapper(),
      })

      expect(result.current[2]).toHaveProperty('error')
    })
  })
})
