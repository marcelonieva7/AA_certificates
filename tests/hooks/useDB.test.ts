import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import React from 'react'
import { useDB } from '@/hooks/useDB'
import { DBContext } from '@/context/db-context'

describe('useDB', () => {
  // Create a mock database
  const mockDB = {
    name: 'test-db',
    version: 1,
    objectStoreNames: {
      contains: vi.fn().mockReturnValue(true),
    },
  } as unknown as IDBDatabase

  const createWrapper = (db: IDBDatabase | null = mockDB) => {
    return ({ children }: { children: React.ReactNode }) => {
      return React.createElement(DBContext.Provider, {
        value: db ? { db } : null,
        children,
      })
    }
  }

  describe('initialization', () => {
    it('returns database when used within DBProvider', () => {
      const { result } = renderHook(() => useDB(), {
        wrapper: createWrapper(mockDB),
      })

      expect(result.current).toBe(mockDB)
    })

    it('throws error when used outside DBProvider', () => {
      // Create a wrapper that provides null (no db)
      const NullWrapper = createWrapper(null)
      
      expect(() => {
        renderHook(() => useDB(), {
          wrapper: NullWrapper,
        })
      }).toThrow('useDB must be used within DBProvider')
    })
  })

  describe('database access', () => {
    it('provides access to database name', () => {
      const { result } = renderHook(() => useDB(), {
        wrapper: createWrapper(mockDB),
      })

      expect(result.current.name).toBe('test-db')
    })

    it('provides access to database version', () => {
      const { result } = renderHook(() => useDB(), {
        wrapper: createWrapper(mockDB),
      })

      expect(result.current.version).toBe(1)
    })

    it('provides access to object store names', () => {
      const { result } = renderHook(() => useDB(), {
        wrapper: createWrapper(mockDB),
      })

      expect(result.current.objectStoreNames).toBeDefined()
    })
  })

  describe('with different database instances', () => {
    it('returns different database instances correctly', () => {
      const db1 = { name: 'db1', version: 1 } as IDBDatabase
      const db2 = { name: 'db2', version: 2 } as IDBDatabase

      const { result: result1 } = renderHook(() => useDB(), {
        wrapper: createWrapper(db1),
      })
      
      const { result: result2 } = renderHook(() => useDB(), {
        wrapper: createWrapper(db2),
      })

      expect(result1.current).toBe(db1)
      expect(result2.current).toBe(db2)
      expect(result1.current).not.toBe(result2.current)
    })
  })
})
