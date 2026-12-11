import {useCallback, useRef, useState} from 'react'
import type {AppKey, Entry, ExportScope} from '../types'
import type {ViewMode} from './useEntryFilters'

interface Options {
  /** 提交搜索词时写入历史（来自 useUserData.pushHistory） */
  onCommitSearch?: (term: string) => void
}

/** App 壳层：筛选 / 视图 / 弹窗 / 焦点等 UI 状态（不含分类业务） */
export function useAppShellState({ onCommitSearch }: Options = {}) {
  const [appKey, setAppKey] = useState<AppKey>('excel')
  const [category, setCategory] = useState<string>('全部')
  const [query, setQuery] = useState('')
  const [onlyFeatured, setOnlyFeatured] = useState(false)
  const [priorityByFreq, setPriorityByFreq] = useState(false)
  const [view, setView] = useState<ViewMode>('card')
  const [scope, setScope] = useState<ExportScope>('filtered')
  const [showAdd, setShowAdd] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [noteEntry, setNoteEntry] = useState<Entry | null>(null)
  const [showBatch, setShowBatch] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [showDaily, setShowDaily] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [focusIndex, setFocusIndex] = useState(-1)
  const [compareA, setCompareA] = useState('')
  const [compareB, setCompareB] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  /** 提交搜索：更新 query，并可选写入历史 */
  const commitSearch = useCallback((term: string) => {
    setQuery(term)
    onCommitSearch?.(term)
  }, [onCommitSearch])

  /**
   * 切换应用时重置筛选与弹层。
   * setAddingCategory 来自 useCategoryManager，需由调用方传入以保持原重置逻辑。
   */
  const switchApp = useCallback((key: AppKey, setAddingCategory: (v: boolean) => void) => {
    setAppKey(key)
    setCategory('全部')
    setQuery('')
    setOnlyFeatured(false)
    setShowHistory(false)
    setNoteEntry(null)
    setShowBatch(false)
    setAddingCategory(false)
    setCompareA('')
    setCompareB('')
  }, [])

  /** 是否有任意弹层打开（addingCategory 由 useCategoryManager 提供） */
  const getAnyModalOpen = useCallback((addingCategory: boolean) => (
    showAdd || showHistory || !!noteEntry || showBatch || addingCategory || showHelp || showDaily
  ), [showAdd, showHistory, noteEntry, showBatch, showHelp, showDaily])

  return {
    appKey, setAppKey,
    category, setCategory,
    query, setQuery,
    onlyFeatured, setOnlyFeatured,
    priorityByFreq, setPriorityByFreq,
    view, setView,
    scope, setScope,
    showAdd, setShowAdd,
    showHistory, setShowHistory,
    noteEntry, setNoteEntry,
    showBatch, setShowBatch,
    immersive, setImmersive,
    showDaily, setShowDaily,
    showHelp, setShowHelp,
    focusIndex, setFocusIndex,
    compareA, setCompareA,
    compareB, setCompareB,
    searchRef,
    commitSearch,
    switchApp,
    getAnyModalOpen,
  }
}
