import {useEffect, type Dispatch, type RefObject, type SetStateAction} from 'react'
import type {Entry} from '../types'
import type {ViewMode} from './useEntryFilters'

interface Params {
  immersive: boolean
  anyModalOpen: boolean
  focusEntries: Entry[]
  focusIndex: number
  view: ViewMode
  appKey: string
  searchRef: RefObject<HTMLInputElement>
  copySyntax: (entry: Entry) => void | Promise<void>
  setImmersive: (v: boolean) => void
  setShowAdd: (v: boolean) => void
  setShowHistory: (v: boolean) => void
  setNoteEntry: (v: Entry | null) => void
  setShowBatch: (v: boolean) => void
  setAddingCategory: (v: boolean) => void
  setShowHelp: (v: boolean) => void
  setShowDaily: (v: boolean) => void
  setQuery: (v: string) => void
  setFocusIndex: Dispatch<SetStateAction<number>>
}

/** 键盘快捷键：Esc / / / ? / j / k / Enter，以及焦点滚动 */
export function useKeyboardNav({
  immersive, anyModalOpen, focusEntries, focusIndex, view, appKey,
  searchRef, copySyntax,
  setImmersive, setShowAdd, setShowHistory, setNoteEntry, setShowBatch,
  setAddingCategory, setShowHelp, setShowDaily, setQuery, setFocusIndex,
}: Params) {
  // 切换视图 / 应用时清空焦点，避免越界
  useEffect(() => {
    setFocusIndex(-1)
  }, [view, appKey, setFocusIndex])

  // 焦点变化时滚动到对应卡片
  useEffect(() => {
    if (focusIndex < 0) return
    document.getElementById(`entry-card-${focusIndex}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [focusIndex, view])

  // 键盘快捷键：Esc（优先级：沉浸 → 弹层 → 搜索）、/、?、j/k、Enter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const typing =
        el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.tagName === 'SELECT' ||
        Boolean(el?.isContentEditable)

      if (e.key === 'Escape') {
        if (immersive) {
          setImmersive(false)
          return
        }
        const searchFocused = document.activeElement === searchRef.current
        setShowAdd(false)
        setShowHistory(false)
        setNoteEntry(null)
        setShowBatch(false)
        setAddingCategory(false)
        setShowHelp(false)
        setShowDaily(false)
        if (searchFocused) {
          setQuery('')
          ;(document.activeElement as HTMLElement).blur()
        }
        setFocusIndex(-1)
        return
      }

      if (typing) return
      if (anyModalOpen) return

      // 保留原有行为：非输入状态下 / 聚焦搜索
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }

      if (e.key === '?') {
        e.preventDefault()
        setShowHelp(true)
        return
      }

      if (e.key === 'j' || e.key === 'k') {
        if (focusEntries.length === 0) return
        e.preventDefault()
        setFocusIndex((prev) =>
          e.key === 'j' ? Math.min(prev + 1, focusEntries.length - 1) : Math.max(prev - 1, 0),
        )
        return
      }

      if (e.key === 'Enter') {
        const target = focusEntries[focusIndex]
        if (!target) return
        e.preventDefault()
        void copySyntax(target)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [
    immersive, anyModalOpen, focusEntries, focusIndex, copySyntax, searchRef,
    setImmersive, setShowAdd, setShowHistory, setNoteEntry, setShowBatch,
    setAddingCategory, setShowHelp, setShowDaily, setQuery, setFocusIndex,
  ])
}
