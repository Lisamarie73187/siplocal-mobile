import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { useSunsetSchedule } from '@/hooks/useSunsetSchedule'
import { darkTheme, lightTheme, type Theme } from '@/theme/tokens'
import { logger } from '@/utils/logger'

export type ThemeMode = 'auto' | 'light' | 'dark'
export type ResolvedThemeMode = 'light' | 'dark'

export interface UseThemeResult extends Theme {
  mode: ThemeMode
  resolvedMode: ResolvedThemeMode
  setMode: (mode: ThemeMode) => void
}

const THEME_MODE_STORAGE_KEY = 'siplocal:theme-mode'

const ThemeContext = createContext<UseThemeResult | null>(null)

function isThemeMode(value: string): value is ThemeMode {
  return value === 'auto' || value === 'light' || value === 'dark'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('auto')
  const { isNight } = useSunsetSchedule()

  useEffect(() => {
    AsyncStorage.getItem(THEME_MODE_STORAGE_KEY)
      .then((stored) => {
        if (stored && isThemeMode(stored)) {
          setModeState(stored)
        }
      })
      .catch((error: unknown) => {
        logger.warn('Failed to load theme mode', error)
      })
  }, [])

  const setMode = useCallback((nextMode: ThemeMode): void => {
    setModeState(nextMode)
    AsyncStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode).catch((error: unknown) => {
      logger.warn('Failed to persist theme mode', error)
    })
  }, [])

  const resolvedMode = useMemo((): ResolvedThemeMode => {
    if (mode === 'auto') {
      return isNight ? 'dark' : 'light'
    }
    return mode
  }, [mode, isNight])

  const theme = resolvedMode === 'dark' ? darkTheme : lightTheme

  const value = useMemo(
    (): UseThemeResult => ({
      ...theme,
      mode,
      resolvedMode,
      setMode,
    }),
    [theme, mode, resolvedMode, setMode],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): UseThemeResult {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
