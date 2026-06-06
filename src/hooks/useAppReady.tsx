import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const MIN_SPLASH_MS = 600

interface AppReadyContextValue {
  isReady: boolean
  markNavigationReady: () => void
  markContentReady: () => void
}

const AppReadyContext = createContext<AppReadyContextValue | null>(null)

export function AppReadyProvider({
  authLoading,
  children,
}: {
  authLoading: boolean
  children: ReactNode
}) {
  const [navigationReady, setNavigationReady] = useState(false)
  const [contentReady, setContentReady] = useState(false)
  const [minTimeElapsed, setMinTimeElapsed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_SPLASH_MS)
    return () => clearTimeout(timer)
  }, [])

  const markNavigationReady = useCallback((): void => {
    setNavigationReady(true)
  }, [])

  const markContentReady = useCallback((): void => {
    setContentReady(true)
  }, [])

  const isReady = !authLoading && navigationReady && contentReady && minTimeElapsed

  const value = useMemo(
    () => ({ isReady, markNavigationReady, markContentReady }),
    [isReady, markNavigationReady, markContentReady],
  )

  return <AppReadyContext.Provider value={value}>{children}</AppReadyContext.Provider>
}

export function useAppReady(): AppReadyContextValue {
  const context = useContext(AppReadyContext)
  if (!context) {
    throw new Error('useAppReady must be used within AppReadyProvider')
  }
  return context
}
