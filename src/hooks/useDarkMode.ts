import {
  useLocalStorage,
  useMediaQuery,
} from 'usehooks-ts'

const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)'
const LOCAL_STORAGE_KEY = 'dark-mode'

type DarkModeOptions = {
  defaultValue?: boolean
  localStorageKey?: string
  initializeWithValue?: boolean
}

type DarkModeReturn = {
  isDarkMode: boolean
  toggleDarkMode: () => void
  enable: () => void
  disable: () => void
}

export function useDarkMode(options: DarkModeOptions = {}): DarkModeReturn {
  const {
    defaultValue,
    localStorageKey = LOCAL_STORAGE_KEY,
    initializeWithValue = true,
  } = options

  const isDarkOS = useMediaQuery(COLOR_SCHEME_QUERY, {
    initializeWithValue,
    defaultValue,
  })
  const [isDarkMode, setDarkMode] = useLocalStorage<boolean>(
    localStorageKey,
    defaultValue ?? isDarkOS ?? false,
    { initializeWithValue },
  )

  return {
    isDarkMode,
    toggleDarkMode: () => {
      const aside = document.getElementById('aside_bar') as HTMLElement

      if (!document.startViewTransition) {
        setDarkMode(prev => {
          updateDarkModeClass(!prev)
          return !prev
        })
      } else {
        const viewTransition = document.startViewTransition(() => {
          aside.classList.add('transition-aside')
          setDarkMode(prev => {
            updateDarkModeClass(!prev)
            return !prev
          })
          /* document.documentElement.style.setProperty('--animacion-salida', 'mi-animacion-especial'); */
        });

        viewTransition.finished.then(() => aside?.classList.remove('transition-aside'))
      }

    },
    enable: () => {
      setDarkMode(true)
    },
    disable: () => {
      setDarkMode(false)
    }
  }
}

export function updateDarkModeClass(darkMode: boolean) {
  if (darkMode) {
    document.documentElement.classList.add('dark')
    return
  }
  document.documentElement.classList.remove('dark');
}