import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useThemeColor, THEME_COLORS, updateColorProperties } from '@/hooks/useThemeColor'

describe('useThemeColor', () => {
  // Store original localStorage
  let originalLocalStorage: Storage

  beforeEach(() => {
    // Store original
    originalLocalStorage = window.localStorage
    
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

    // Mock document.documentElement.style methods
    // const originalSetProperty = document.documentElement.style.setProperty
    vi.spyOn(document.documentElement.style, 'setProperty').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    // Restore original localStorage
    Object.defineProperty(window, 'localStorage', {
      value: originalLocalStorage,
      writable: true,
      configurable: true,
    })
  })

  describe('initialization', () => {
    it('returns default theme color (first color)', () => {
      const { result } = renderHook(() => useThemeColor())
      
      expect(result.current.themeColor).toEqual(THEME_COLORS[0])
    })

    it('returns custom default value when provided', () => {
      const customColor = THEME_COLORS[1]
      const { result } = renderHook(() => useThemeColor({ defaultValue: customColor }))
      
      expect(result.current.themeColor).toEqual(customColor)
    })

    it('loads theme color from localStorage', () => {
      const savedColor = THEME_COLORS[2]
      window.localStorage.setItem('theme-color', JSON.stringify(savedColor))
      
      const { result } = renderHook(() => useThemeColor())
      
      expect(result.current.themeColor).toEqual(savedColor)
    })

    it('uses custom localStorage key when provided', () => {
      const savedColor = THEME_COLORS[3]
      window.localStorage.setItem('custom-theme-key', JSON.stringify(savedColor))
      
      const { result } = renderHook(() => useThemeColor({ localStorageKey: 'custom-theme-key' }))
      
      expect(result.current.themeColor).toEqual(savedColor)
    })
  })

  describe('setThemeColor', () => {
    it('updates theme color state', () => {
      const { result } = renderHook(() => useThemeColor())
      const newColor = THEME_COLORS[2]
      
      act(() => {
        result.current.setThemeColor(newColor)
      })
      
      expect(result.current.themeColor).toEqual(newColor)
    })

    it('saves theme color to localStorage', () => {
      const { result } = renderHook(() => useThemeColor())
      const newColor = THEME_COLORS[3]
      
      act(() => {
        result.current.setThemeColor(newColor)
      })
      
      expect(window.localStorage.setItem).toHaveBeenCalledWith('theme-color', JSON.stringify(newColor))
    })

    it('saves to custom localStorage key', () => {
      const { result } = renderHook(() => useThemeColor({ localStorageKey: 'custom-key' }))
      const newColor = THEME_COLORS[1]
      
      act(() => {
        result.current.setThemeColor(newColor)
      })
      
      expect(window.localStorage.setItem).toHaveBeenCalledWith('custom-key', JSON.stringify(newColor))
    })
  })

  describe('updateColorProperties', () => {
    it('updates CSS custom properties', () => {
      const color = THEME_COLORS[0]
      
      updateColorProperties(color)
      
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--primary-oklch', color.primary)
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--primary-oklch-dark', color.dark)
    })

    it('updates with different theme colors', () => {
      const color = THEME_COLORS[2]
      
      updateColorProperties(color)
      
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--primary-oklch', color.primary)
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--primary-oklch-dark', color.dark)
    })
  })

  describe('setThemeColor integration', () => {
    it('updates CSS properties when theme changes', () => {
      const { result } = renderHook(() => useThemeColor())
      const newColor = THEME_COLORS[4]
      
      act(() => {
        result.current.setThemeColor(newColor)
      })
      
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--primary-oklch', newColor.primary)
      expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--primary-oklch-dark', newColor.dark)
    })
  })

  describe('THEME_COLORS constant', () => {
    it('contains expected colors', () => {
      expect(THEME_COLORS).toHaveLength(5)
      expect(THEME_COLORS[0].value).toBe('blue')
      expect(THEME_COLORS[1].value).toBe('pink')
      expect(THEME_COLORS[2].value).toBe('green')
      expect(THEME_COLORS[3].value).toBe('purple')
      expect(THEME_COLORS[4].value).toBe('orange')
    })

    it('each color has required properties', () => {
      THEME_COLORS.forEach(color => {
        expect(color).toHaveProperty('name')
        expect(color).toHaveProperty('value')
        expect(color).toHaveProperty('primary')
        expect(color).toHaveProperty('dark')
        expect(color).toHaveProperty('hex')
      })
    })
  })
})
