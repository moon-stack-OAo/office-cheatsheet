import {createContext, useContext, useMemo, type Dispatch, type ReactNode, type SetStateAction} from 'react'
import type {AppKey, Entry} from '../types'
import {
  useCopyCounts,
  useCustomCategories,
  useCustomEntries,
  useEntryNotes,
  useFavorites,
  useSearchHistory,
} from '../utils/storage'

type CustomEntry = Entry & { app: AppKey }

type UserDataContextValue = {
  favs: string[]
  toggle: (id: string) => void
  isFav: (id: string) => boolean
  replaceFavs: Dispatch<SetStateAction<string[]>>

  custom: CustomEntry[]
  addCustom: (entry: CustomEntry) => void
  removeCustom: (id: string) => void
  updateEntryCategory: (id: string, category: string) => void
  replaceCustom: Dispatch<SetStateAction<CustomEntry[]>>

  customCategories: Record<AppKey, string[]>
  addCategory: (app: AppKey, name: string) => void
  removeCategory: (app: AppKey, name: string) => void
  replaceCustomCategories: Dispatch<SetStateAction<Record<AppKey, string[]>>>

  entryNotes: Record<string, string>
  setNote: (id: string, text: string) => void
  replaceNotes: Dispatch<SetStateAction<Record<string, string>>>

  copyCounts: Record<string, number>
  recordCopy: (id: string) => void
  removeCopyCount: (id: string) => void

  history: string[]
  pushHistory: (q: string) => void
  clearHistory: () => void
}

const UserDataContext = createContext<UserDataContextValue | null>(null)

/** 用户持久化数据：收藏、自建条目、备注、频次、搜索历史等 */
export function UserDataProvider({ children }: { children: ReactNode }) {
  const { favs, toggle, replace: replaceFavs } = useFavorites()
  const {
    custom,
    add: addCustom,
    remove: removeCustom,
    updateCategory: updateEntryCategory,
    replace: replaceCustom,
  } = useCustomEntries()
  const {
    customCategories,
    addCategory,
    removeCategory,
    replace: replaceCustomCategories,
  } = useCustomCategories()
  const { entryNotes, setNote, replace: replaceNotes } = useEntryNotes()
  const { copyCounts, recordCopy, remove: removeCopyCount } = useCopyCounts()
  const { history, push: pushHistory, clear: clearHistory } = useSearchHistory()

  const value = useMemo(
    () => ({
      favs,
      toggle,
      // useFavorites 每次渲染都会新建 isFav；在此按 favs 派生，便于 value 稳定
      isFav: (id: string) => favs.includes(id),
      replaceFavs,
      custom,
      addCustom,
      removeCustom,
      updateEntryCategory,
      replaceCustom,
      customCategories,
      addCategory,
      removeCategory,
      replaceCustomCategories,
      entryNotes,
      setNote,
      replaceNotes,
      copyCounts,
      recordCopy,
      removeCopyCount,
      history,
      pushHistory,
      clearHistory,
    }),
    [
      favs,
      toggle,
      replaceFavs,
      custom,
      addCustom,
      removeCustom,
      updateEntryCategory,
      replaceCustom,
      customCategories,
      addCategory,
      removeCategory,
      replaceCustomCategories,
      entryNotes,
      setNote,
      replaceNotes,
      copyCounts,
      recordCopy,
      removeCopyCount,
      history,
      pushHistory,
      clearHistory,
    ],
  )

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}

export function useUserData(): UserDataContextValue {
  const ctx = useContext(UserDataContext)
  if (!ctx) throw new Error('useUserData must be used within UserDataProvider')
  return ctx
}
