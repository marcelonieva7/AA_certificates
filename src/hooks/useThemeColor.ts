import {
  useLocalStorage,
} from 'usehooks-ts'

const LOCAL_STORAGE_KEY = 'theme-color'

export const THEME_COLORS = [
  { name: 'Azul', value: 'blue', primary: 'oklch(0.6 0.18 253.92)', dark: 'oklch(0.53 0.15 252.21)', hex: '#197fe6' },
  { name: 'Rosa', value: 'pink', primary: 'oklch(0.66 0.21 354.31)', dark: 'oklch(0.59 0.22 0.59)', hex: '#ec4899' },
  { name: 'Verde', value: 'green', primary: 'oklch(0.7 0.15 162.47)', dark: 'oklch(0.6 0.13 163.22)', hex: '#10b981' },
  { name: 'Morado', value: 'purple', primary: 'oklch(0.61 0.22 292.73)', dark: 'oklch(0.54 0.25 293.02)', hex: '#8b5cf6' },
  { name: 'Naranja', value: 'orange', primary: 'oklch(0.7 0.19 47.6)', dark: 'oklch(0.65 0.19 41.11)', hex: '#f97316' },
] as const;

export type ThemeColor = typeof THEME_COLORS[number]

type ThemeColorOptions = {
  defaultValue?: ThemeColor
  localStorageKey?: string
  initializeWithValue?: boolean
}

type ThemeColorReturn = {
  themeColor: ThemeColor
  setThemeColor: (t: ThemeColor) => void
}

export function useThemeColor(options: ThemeColorOptions = {}): ThemeColorReturn {
  const {
    defaultValue,
    localStorageKey = LOCAL_STORAGE_KEY,
    initializeWithValue = true,
  } = options
  const [color, setColor] = useLocalStorage<ThemeColor>(
    localStorageKey,
    defaultValue ?? THEME_COLORS[0],
    { initializeWithValue },
  )

  const setThemeColor = (themeColor: ThemeColor) => {
    updateColorProperties(themeColor)
    setColor(themeColor)
  }

  return {
    themeColor: color,
    setThemeColor
  }
}

export function updateColorProperties(themeColor: ThemeColor) {
  document.documentElement.style.setProperty('--primary-oklch', themeColor.primary);
  document.documentElement.style.setProperty('--primary-oklch-dark', themeColor.dark);
}