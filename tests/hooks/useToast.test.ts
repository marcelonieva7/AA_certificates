import { describe, it, expect, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useToast } from '@/hooks/useToast'
import { ToastContext } from '@/context/toast-context'
import { createElement } from 'react'

describe('useToast', () => {
  // Create mock toast actions
  const mockToastActions = {
    show: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    dismiss: vi.fn(),
  }

  const createWrapper = (actions = mockToastActions) => {
    return ({ children }: { children: React.ReactNode }) => {
      return createElement(ToastContext.Provider, {
        value: actions,
        children,
      })
    }
  }

  describe('initialization', () => {
    it('returns toast actions when used within ToastProvider', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(result.current).toBe(mockToastActions)
    })

    it('throws error when used outside ToastProvider', () => {
      const NullWrapper = createWrapper(null as unknown as typeof mockToastActions)
      
      expect(() => {
        renderHook(() => useToast(), {
          wrapper: NullWrapper,
        })
      }).toThrow('useToast must be used inside ToastProvider')
    })
  })

  describe('toast actions', () => {
    it('provides show function', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(typeof result.current.show).toBe('function')
    })

    it('provides success function', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(typeof result.current.success).toBe('function')
    })

    it('provides error function', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(typeof result.current.error).toBe('function')
    })

    it('provides info function', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(typeof result.current.info).toBe('function')
    })

    it('provides warning function', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(typeof result.current.warning).toBe('function')
    })

    it('provides dismiss function', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })

      expect(typeof result.current.dismiss).toBe('function')
    })
  })

  describe('toast functions work correctly', () => {
    it('success can be called with text and duration', () => {
      const successMock = vi.fn()
      const customActions = { ...mockToastActions, success: successMock }
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(customActions),
      })

      result.current.success('Operation successful', 5000)

      expect(successMock).toHaveBeenCalledWith('Operation successful', 5000)
    })

    it('error can be called with text', () => {
      const errorMock = vi.fn()
      const customActions = { ...mockToastActions, error: errorMock }
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(customActions),
      })

      result.current.error('Something went wrong')

      expect(errorMock).toHaveBeenCalledWith('Something went wrong')
    })

    it('info can be called with text', () => {
      const infoMock = vi.fn()
      const customActions = { ...mockToastActions, info: infoMock }
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(customActions),
      })

      result.current.info('Information message')

      expect(infoMock).toHaveBeenCalledWith('Information message')
    })

    it('warning can be called with text', () => {
      const warningMock = vi.fn()
      const customActions = { ...mockToastActions, warning: warningMock }
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(customActions),
      })

      result.current.warning('Warning message')

      expect(warningMock).toHaveBeenCalledWith('Warning message')
    })

    it('dismiss can be called with id', () => {
      const dismissMock = vi.fn()
      const customActions = { ...mockToastActions, dismiss: dismissMock }
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(customActions),
      })

      result.current.dismiss('toast-123')

      expect(dismissMock).toHaveBeenCalledWith('toast-123')
    })

    it('show can be called with message object', () => {
      const showMock = vi.fn()
      const customActions = { ...mockToastActions, show: showMock }
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(customActions),
      })

      const message = { type: 'success' as const, text: 'Custom message', duration: 3000 }
      result.current.show(message)

      expect(showMock).toHaveBeenCalledWith(message)
    })
  })

  describe('with different toast instances', () => {
    it('returns different toast actions correctly', () => {
      const toastActions1 = { ...mockToastActions }
      const toastActions2 = { ...mockToastActions, success: vi.fn() }

      const { result: result1 } = renderHook(() => useToast(), {
        wrapper: createWrapper(toastActions1),
      })
      
      const { result: result2 } = renderHook(() => useToast(), {
        wrapper: createWrapper(toastActions2),
      })

      expect(result1.current).toBe(toastActions1)
      expect(result2.current).toBe(toastActions2)
      expect(result1.current).not.toBe(result2.current)
    })
  })

  describe('return object', () => {
    it('returns all required methods', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })
      
      expect(result.current).toHaveProperty('show')
      expect(result.current).toHaveProperty('success')
      expect(result.current).toHaveProperty('error')
      expect(result.current).toHaveProperty('info')
      expect(result.current).toHaveProperty('warning')
      expect(result.current).toHaveProperty('dismiss')
    })

    it('all methods are functions', () => {
      const { result } = renderHook(() => useToast(), {
        wrapper: createWrapper(mockToastActions),
      })
      
      expect(typeof result.current.show).toBe('function')
      expect(typeof result.current.success).toBe('function')
      expect(typeof result.current.error).toBe('function')
      expect(typeof result.current.info).toBe('function')
      expect(typeof result.current.warning).toBe('function')
      expect(typeof result.current.dismiss).toBe('function')
    })
  })
})
