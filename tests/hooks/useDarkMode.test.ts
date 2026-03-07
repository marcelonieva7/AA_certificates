import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDarkMode, updateDarkModeClass } from '@/hooks/useDarkMode'

describe('useDarkMode', () => {
  // Store originals
  let originalLocalStorage: Storage
  let originalMatchMedia: typeof window.matchMedia
  let classListMock: { add: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn>; contains: ReturnType<typeof vi.fn>; toggle: ReturnType<typeof vi.fn> }

  beforeEach(() => {
    // Store originals
    originalLocalStorage = window.localStorage
    originalMatchMedia = window.matchMedia

    // Create mock localStorage
    let localStorageData: Record<string, string> = {}
    const mockLocalStorage = {
      getItem: vi.fn((key: string) => localStorageData[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        localStorageData[key] = value
      }),
      removeItem: vi.fn((key: string) => {
        delete localStorageData[key]
      }),
      clear: vi.fn(() => {
        localStorageData = {}
      }),
      key: vi.fn((index: number) => Object.keys(localStorageData)[index] || null),
      get length() { return Object.keys(localStorageData).length },
    } as Storage

    // Apply mock
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
      configurable: true,
    })

    // Mock matchMedia
    const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
    Object.defineProperty(window, 'matchMedia', {
      value: mockMatchMedia,
      writable: true,
      configurable: true,
    })

    // Mock document.documentElement.classList
    classListMock = {
      add: vi.fn(),
      remove: vi.fn(),
      contains: vi.fn().mockReturnValue(false),
      toggle: vi.fn().mockReturnValue(true),
    }
    
    Object.defineProperty(document.documentElement, 'classList', {
      value: classListMock,
      writable: true,
      configurable: true,
    })

    // Mock getElementById for aside_bar
    const originalGetElementById = document.getElementById
    vi.spyOn(document, 'getElementById').mockImplementation((id: string) => {
      if (id === 'aside_bar') {
        return {
          classList: {
            add: vi.fn(),
            remove: vi.fn(),
          },
        } as unknown as HTMLElement
      }
      return originalGetElementById.call(document, id)
    })

    // Mock document.startViewTransition
    Object.defineProperty(document, 'startViewTransition', {
      value: undefined,
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    // Restore originals
    Object.defineProperty(window, 'localStorage', {
      value: originalLocalStorage,
      writable: true,
      configurable: true,
    })
    Object.defineProperty(window, 'matchMedia', {
      value: originalMatchMedia,
      writable: true,
      configurable: true,
    })
  })

  describe('initialization', () => {
    it('returns false by default when no preference', () => {
      const { result } = renderHook(() => useDarkMode())
      
      expect(result.current.isDarkMode).toBe(false)
    })

    it('returns custom default value when provided', () => {
      const { result } = renderHook(() => useDarkMode({ defaultValue: true }))
      
      expect(result.current.isDarkMode).toBe(true)
    })

    it('loads dark mode from localStorage', () => {
      window.localStorage.setItem('dark-mode', 'true')
      
      const { result } = renderHook(() => useDarkMode())
      
      expect(result.current.isDarkMode).toBe(true)
    })

    it('uses custom localStorage key when provided', () => {
      window.localStorage.setItem('custom-dark-key', 'true')
      
      const { result } = renderHook(() => useDarkMode({ localStorageKey: 'custom-dark-key' }))
      
      expect(result.current.isDarkMode).toBe(true)
    })
  })

  describe('toggleDarkMode', () => {
    it('toggles from false to true', () => {
      const { result } = renderHook(() => useDarkMode())
      
      act(() => {
        result.current.toggleDarkMode()
      })
      
      expect(result.current.isDarkMode).toBe(true)
    })

    it('toggles from true to false', () => {
      const { result } = renderHook(() => useDarkMode({ defaultValue: true }))
      
      act(() => {
        result.current.toggleDarkMode()
      })
      
      expect(result.current.isDarkMode).toBe(false)
    })

    it('saves toggled state to localStorage', () => {
      const { result } = renderHook(() => useDarkMode())
      
      act(() => {
        result.current.toggleDarkMode()
      })
      
      expect(window.localStorage.setItem).toHaveBeenCalledWith('dark-mode', 'true')
    })
  })

  describe('enable/disable', () => {
    it('enable sets dark mode to true', () => {
      const { result } = renderHook(() => useDarkMode())
      
      act(() => {
        result.current.enable()
      })
      
      expect(result.current.isDarkMode).toBe(true)
    })

    it('disable sets dark mode to false', () => {
      const { result } = renderHook(() => useDarkMode({ defaultValue: true }))
      
      act(() => {
        result.current.disable()
      })
      
      expect(result.current.isDarkMode).toBe(false)
    })

    it('enable saves to localStorage', () => {
      const { result } = renderHook(() => useDarkMode())
      
      act(() => {
        result.current.enable()
      })
      
      expect(window.localStorage.setItem).toHaveBeenCalledWith('dark-mode', 'true')
    })

    it('disable saves to localStorage', () => {
      const { result } = renderHook(() => useDarkMode({ defaultValue: true }))
      
      act(() => {
        result.current.disable()
      })
      
      expect(window.localStorage.setItem).toHaveBeenCalledWith('dark-mode', 'false')
    })
  })

  describe('updateDarkModeClass', () => {
    it('adds dark class when dark mode is enabled', () => {
      updateDarkModeClass(true)
      
      expect(classListMock.add).toHaveBeenCalledWith('dark')
    })

    it('removes dark class when dark mode is disabled', () => {
      updateDarkModeClass(false)
      
      expect(classListMock.remove).toHaveBeenCalledWith('dark')
    })

    it('does not add dark class when already dark mode is false', () => {
      updateDarkModeClass(false)
      
      expect(classListMock.add).not.toHaveBeenCalled()
    })
  })

  describe('integration', () => {
    it('toggle updates document class', () => {
      const { result } = renderHook(() => useDarkMode())
      
      act(() => {
        result.current.toggleDarkMode()
      })
      
      // After toggle, the dark class should be added
      expect(classListMock.add).toHaveBeenCalled()
    })

    it('enable updates state but not document class directly', () => {
      const { result } = renderHook(() => useDarkMode())
      
      act(() => {
        result.current.enable()
      })
      
      // enable() only updates state; class update happens via toggle mechanism
      expect(result.current.isDarkMode).toBe(true)
    })

    it('disable updates state but not document class directly', () => {
      const { result } = renderHook(() => useDarkMode({ defaultValue: true }))
      
      act(() => {
        result.current.disable()
      })
      
      // disable() only updates state; class update happens via toggle mechanism
      expect(result.current.isDarkMode).toBe(false)
    })
  })

  describe('return object', () => {
    it('returns all required methods', () => {
      const { result } = renderHook(() => useDarkMode())
      
      expect(result.current).toHaveProperty('isDarkMode')
      expect(result.current).toHaveProperty('toggleDarkMode')
      expect(result.current).toHaveProperty('enable')
      expect(result.current).toHaveProperty('disable')
    })

    it('toggleDarkMode is a function', () => {
      const { result } = renderHook(() => useDarkMode())
      
      expect(typeof result.current.toggleDarkMode).toBe('function')
    })

    it('enable is a function', () => {
      const { result } = renderHook(() => useDarkMode())
      
      expect(typeof result.current.enable).toBe('function')
    })

    it('disable is a function', () => {
      const { result } = renderHook(() => useDarkMode())
      
      expect(typeof result.current.disable).toBe('function')
    })
  })
})
