import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import type { Member, NewMember } from '@/types'

// Mock repository methods at module level via globalThis
const mockRepo = {
  getAll: vi.fn(),
  getById: vi.fn(),
  add: vi.fn(),
  addMany: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  clear: vi.fn(),
}

// Store mock on globalThis for access inside vi.mock factory
;(globalThis as Record<string, unknown>).__mockRepo__ = mockRepo

vi.mock('@/hooks/useDB', () => ({
  useDB: vi.fn(() => ({}) as IDBDatabase)
}))

vi.mock('@/db/repository/members', () => ({
  MemberRepository: class MockMemberRepository {
    getAll = vi.fn()
    getById = vi.fn()
    add = vi.fn()
    addMany = vi.fn()
    update = vi.fn()
    delete = vi.fn()
    clear = vi.fn()
    constructor(_db: IDBDatabase) {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      this.getAll = repo.getAll
      this.getById = repo.getById
      this.add = repo.add
      this.addMany = repo.addMany
      this.update = repo.update
      this.delete = repo.delete
      this.clear = repo.clear
    }
  }
}))

// Import after mocks are set up
import { useMembers } from '@/hooks/members/useMembers'

describe('useMembers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset mock implementations after clearing
    const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
    repo.getAll.mockResolvedValue([])
    repo.getById.mockResolvedValue(null)
    repo.add.mockResolvedValue(1)
    repo.addMany.mockResolvedValue(undefined)
    repo.update.mockResolvedValue(undefined)
    repo.delete.mockResolvedValue(undefined)
    repo.clear.mockResolvedValue(undefined)
  })

  describe('initial loading', () => {
    it('should fetch members on mount when not lazy', async () => {
      const mockMembers: Member[] = [
        { id: 1, name: 'Alice', sobrietyDate: '2020-01-15' },
        { id: 2, name: 'Bob', sobrietyDate: '2019-06-20' },
      ]
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      repo.getAll.mockResolvedValue(mockMembers)

      const { result } = renderHook(() => useMembers())

      // Initially loading
      expect(result.current.loading).toBe(true)
      expect(result.current.members).toEqual([])

      // Wait for data to load
      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.members).toEqual(mockMembers)
      expect(result.current.error).toBeNull()
    })

    it('should not fetch members on mount when lazy is true', async () => {
      const { result } = renderHook(() => useMembers({ lazy: true }))

      expect(result.current.loading).toBe(false)
      expect(mockRepo.getAll).not.toHaveBeenCalled()
    })
  })

  describe('CRUD operations', () => {
    it('should add a new member', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      repo.getAll.mockResolvedValue([])
      repo.add.mockResolvedValue(3)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      const newMember: NewMember = { name: 'Charlie', sobrietyDate: '2021-03-10' }
      const createdMember: Member = { ...newMember, id: 3 }

      await act(async () => {
        await result.current.addMember(newMember)
      })

      expect(repo.add).toHaveBeenCalledWith(newMember)
      expect(result.current.members).toContainEqual(createdMember)
    })

    it('should update an existing member', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const initialMembers: Member[] = [
        { id: 1, name: 'Alice', sobrietyDate: '2020-01-15' },
      ]
      repo.getAll.mockResolvedValue(initialMembers)
      repo.update.mockResolvedValue(undefined)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      // Manually set initial members
      await act(async () => {
        await result.current.reloadMembers()
      })

      await waitFor(() => expect(result.current.members).toHaveLength(1))

      const updatedMember: Member = { id: 1, name: 'Alice Smith', sobrietyDate: '2020-01-15' }

      await act(async () => {
        await result.current.updateMember(updatedMember)
      })

      expect(repo.update).toHaveBeenCalledWith(updatedMember)
      expect(result.current.members[0]).toEqual(updatedMember)
    })

    it('should delete a member', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const initialMembers: Member[] = [
        { id: 1, name: 'Alice', sobrietyDate: '2020-01-15' },
        { id: 2, name: 'Bob', sobrietyDate: '2019-06-20' },
      ]
      repo.getAll.mockResolvedValue(initialMembers)
      repo.delete.mockResolvedValue(undefined)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      // Manually load members first
      await act(async () => {
        await result.current.reloadMembers()
      })

      await waitFor(() => expect(result.current.members).toHaveLength(2))

      await act(async () => {
        await result.current.deleteMember(1)
      })

      expect(repo.delete).toHaveBeenCalledWith(1)
      expect(result.current.members).toHaveLength(1)
      expect(result.current.members[0].id).toBe(2)
    })

    it('should get a member by id', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const member: Member = { id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }
      repo.getById.mockResolvedValue(member)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      await act(async () => {
        await result.current.getById(1)
      })

      expect(repo.getById).toHaveBeenCalledWith(1)
      expect(result.current.currentMember).toEqual(member)
    })

    it('should add multiple members', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const newMembers: NewMember[] = [
        { name: 'Charlie', sobrietyDate: '2021-01-01' },
        { name: 'David', sobrietyDate: '2021-02-01' },
      ]
      const finalMembers: Member[] = [
        { id: 1, name: 'Charlie', sobrietyDate: '2021-01-01' },
        { id: 2, name: 'David', sobrietyDate: '2021-02-01' },
      ]

      repo.addMany.mockResolvedValue(undefined)
      repo.getAll.mockResolvedValue(finalMembers)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      await act(async () => {
        await result.current.addManyMembers(newMembers)
      })

      expect(repo.addMany).toHaveBeenCalledWith(newMembers)
      expect(result.current.members).toEqual(finalMembers)
    })

    it('should clear all members', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const initialMembers: Member[] = [
        { id: 1, name: 'Alice', sobrietyDate: '2020-01-15' },
      ]
      repo.getAll.mockResolvedValue(initialMembers)
      repo.clear.mockResolvedValue(undefined)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      // Manually load members first
      await act(async () => {
        await result.current.reloadMembers()
      })

      await waitFor(() => expect(result.current.members).toHaveLength(1))

      await act(async () => {
        await result.current.clearMembers()
      })

      expect(repo.clear).toHaveBeenCalled()
      expect(result.current.members).toEqual([])
      expect(result.current.currentMember).toBeNull()
    })

    it('should reload members', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const freshMembers: Member[] = [
        { id: 1, name: 'New Member', sobrietyDate: '2023-01-01' },
      ]
      repo.getAll.mockResolvedValue(freshMembers)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      await act(async () => {
        await result.current.reloadMembers()
      })

      expect(repo.getAll).toHaveBeenCalledTimes(1)
      expect(result.current.members).toEqual(freshMembers)
      expect(result.current.loading).toBe(false)
    })
  })

  describe('error handling', () => {
    it('should handle fetch errors', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const error = new Error('Database error')
      repo.getAll.mockRejectedValue(error)

      const { result } = renderHook(() => useMembers())

      await waitFor(() => expect(result.current.loading).toBe(false), { timeout: 3000 })

      expect(result.current.error).toEqual(error)
      expect(result.current.members).toEqual([])
    })

    it('should handle reload errors', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const error = new Error('Reload failed')
      repo.getAll.mockRejectedValue(error)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      await act(async () => {
        await result.current.reloadMembers()
      })

      expect(result.current.error).toEqual(error)
      expect(result.current.loading).toBe(false)
    })

    it('should clear error on successful reload', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      const initialError = new Error('Initial error')
      const successMembers: Member[] = [{ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }]

      // First call fails (initial load), second call succeeds (reload)
      repo.getAll
        .mockRejectedValueOnce(initialError)
        .mockResolvedValueOnce(successMembers)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      // First trigger an error with reload
      await act(async () => {
        await result.current.reloadMembers().catch(() => {}) // catch error
      })

      // Wait for error to appear
      await waitFor(() => expect(result.current.error).toBeTruthy())
      expect(result.current.error?.message).toBe('Initial error')

      // Reload should clear error and load members
      await act(async () => {
        await result.current.reloadMembers()
      })

      expect(result.current.error).toBeNull()
      expect(result.current.members).toEqual(successMembers)
    })
  })

  describe('loading states', () => {
    it('should set loading to true during reload', async () => {
      const repo = (globalThis as Record<string, unknown>).__mockRepo__ as typeof mockRepo
      let resolveGetAll: (value: Member[]) => void
      const getAllPromise = new Promise<Member[]>((resolve) => {
        resolveGetAll = resolve
      })
      repo.getAll.mockReturnValue(getAllPromise)

      const { result } = renderHook(() => useMembers({ lazy: true }))

      // Start reload
      act(() => {
        result.current.reloadMembers()
      })

      expect(result.current.loading).toBe(true)

      // Resolve the promise
      await act(async () => {
        resolveGetAll!([{ id: 1, name: 'Alice', sobrietyDate: '2020-01-15' }])
      })

      await waitFor(() => expect(result.current.loading).toBe(false), { timeout: 3000 })
    })
  })
})
