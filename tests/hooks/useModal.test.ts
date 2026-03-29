import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import React from 'react'
import { useModal } from '@/hooks/useModal'
import { ModalContext } from '@/context/modal-context'
import type { ModalActions, ModalOptions } from '@/components/ui/overlay/Modal'

describe('useModal', () => {
  // Create mock modal actions
  const mockModalActions: ModalActions = {
    open: vi.fn(),
    close: vi.fn(),
  }

  const createWrapper = (actions: ModalActions | null = mockModalActions) => {
    return ({ children }: { children: React.ReactNode }) => {
      return React.createElement(ModalContext.Provider, {
        value: actions,
        children,
      })
    }
  }

  describe('initialization', () => {
    it('returns modal actions when used within ModalProvider', () => {
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(mockModalActions),
      })

      expect(result.current).toBe(mockModalActions)
    })

    it('throws error when used outside ModalProvider', () => {
      const NullWrapper = createWrapper(null)
      
      expect(() => {
        renderHook(() => useModal(), {
          wrapper: NullWrapper,
        })
      }).toThrow('useModal must be used inside ModalProvider')
    })
  })

  describe('modal actions', () => {
    it('provides open function', () => {
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(mockModalActions),
      })

      expect(typeof result.current.open).toBe('function')
    })

    it('provides close function', () => {
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(mockModalActions),
      })

      expect(typeof result.current.close).toBe('function')
    })

    it('open can be called with ModalOptions', () => {
      const openMock = vi.fn()
      const customActions = { ...mockModalActions, open: openMock }
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(customActions),
      })

      const options: ModalOptions = { title: 'Test Modal' }
      result.current.open(options)

      expect(openMock).toHaveBeenCalledWith(options)
    })

    it('close can be called', () => {
      const closeMock = vi.fn()
      const customActions = { ...mockModalActions, close: closeMock }
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(customActions),
      })

      result.current.close()

      expect(closeMock).toHaveBeenCalled()
    })
  })

  describe('with different modal instances', () => {
    it('returns different modal actions correctly', () => {
      const modalActions1 = { open: vi.fn(), close: vi.fn() } as ModalActions
      const modalActions2 = { open: vi.fn(), close: vi.fn() } as ModalActions

      const { result: result1 } = renderHook(() => useModal(), {
        wrapper: createWrapper(modalActions1),
      })
      
      const { result: result2 } = renderHook(() => useModal(), {
        wrapper: createWrapper(modalActions2),
      })

      expect(result1.current).toBe(modalActions1)
      expect(result2.current).toBe(modalActions2)
      expect(result1.current).not.toBe(result2.current)
    })
  })

  describe('return object', () => {
    it('returns all required methods', () => {
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(mockModalActions),
      })
      
      expect(result.current).toHaveProperty('open')
      expect(result.current).toHaveProperty('close')
    })

    it('open is a function', () => {
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(mockModalActions),
      })
      
      expect(typeof result.current.open).toBe('function')
    })

    it('close is a function', () => {
      const { result } = renderHook(() => useModal(), {
        wrapper: createWrapper(mockModalActions),
      })
      
      expect(typeof result.current.close).toBe('function')
    })
  })
})
