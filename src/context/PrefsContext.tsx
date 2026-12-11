import {createContext, useContext, useMemo, type ReactNode} from 'react'
import {dict, type Dict, type Locale} from '../i18n'
import {useLocale, useTheme} from '../utils/storage'

type PrefsContextValue = {
  theme: 'dark' | 'light'
  toggleTheme: () => void
  locale: Locale
  toggleLocale: () => void
  t: Dict
}

const PrefsContext = createContext<PrefsContextValue | null>(null)

/** 主题与语言偏好 */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const { theme, toggle: toggleTheme } = useTheme()
  const { locale, toggle: toggleLocale } = useLocale()
  const t = dict[locale]

  const value = useMemo(
    () => ({ theme, toggleTheme, locale, toggleLocale, t }),
    [theme, toggleTheme, locale, toggleLocale, t],
  )

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs(): PrefsContextValue {
  const ctx = useContext(PrefsContext)
  if (!ctx) throw new Error('usePrefs must be used within PrefsProvider')
  return ctx
}
