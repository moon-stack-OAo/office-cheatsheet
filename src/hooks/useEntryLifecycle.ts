import {useCallback, type Dispatch, type SetStateAction} from 'react'
import type {AppKey, BackupData, Entry} from '../types'
import {fmt, trAppLabel, type Dict, type Locale} from '../i18n'
import type {ToastType} from '../components/Toast'

type CustomEntry = Entry & { app: AppKey }

interface Params {
  replaceFavs: Dispatch<SetStateAction<string[]>>
  replaceCustom: Dispatch<SetStateAction<CustomEntry[]>>
  replaceCustomCategories: Dispatch<SetStateAction<Record<AppKey, string[]>>>
  replaceNotes: Dispatch<SetStateAction<Record<string, string>>>
  addCustom: (entry: CustomEntry) => void
  removeCustom: (id: string) => void
  removeCopyCount: (id: string) => void
  setNote: (id: string, text: string) => void
  pushToast: (message: string, type?: ToastType) => void
  t: Dict
  locale: Locale
  appKey: AppKey
  noteEntry: Entry | null
  setAppKey: (v: AppKey) => void
  setCategory: (v: string) => void
  setQuery: (v: string) => void
  setOnlyFeatured: (v: boolean) => void
  setPriorityByFreq: (v: boolean) => void
  setNoteEntry: (v: Entry | null) => void
  setShowBatch: (v: boolean) => void
  setCompareA: (v: string) => void
  setCompareB: (v: string) => void
}

/** 备份恢复 / 删自建条目 / 存备注 / 批量导入：用户数据与 UI 重置的生命周期操作 */
export function useEntryLifecycle({
  replaceFavs,
  replaceCustom,
  replaceCustomCategories,
  replaceNotes,
  addCustom,
  removeCustom,
  removeCopyCount,
  setNote,
  pushToast,
  t,
  locale,
  appKey,
  noteEntry,
  setAppKey,
  setCategory,
  setQuery,
  setOnlyFeatured,
  setPriorityByFreq,
  setNoteEntry,
  setShowBatch,
  setCompareA,
  setCompareB,
}: Params) {
  // 恢复备份：写回各持久化状态，界面随即刷新
  const handleImportBackup = useCallback((data: BackupData) => {
    replaceFavs(data.favorites)
    replaceCustom(data.custom)
    replaceCustomCategories(data.customCategories)
    replaceNotes(data.entryNotes)
    setAppKey('excel')
    setCategory('全部')
    setQuery('')
    setOnlyFeatured(false)
    setPriorityByFreq(false)
    setNoteEntry(null)
    setShowBatch(false)
    setCompareA('')
    setCompareB('')
  }, [
    replaceFavs, replaceCustom, replaceCustomCategories, replaceNotes,
    setAppKey, setCategory, setQuery, setOnlyFeatured, setPriorityByFreq,
    setNoteEntry, setShowBatch, setCompareA, setCompareB,
  ])

  // 删除自建条目时一并清理其收藏/备注/频次，避免孤儿数据
  const handleRemoveCustom = useCallback((id: string) => {
    removeCustom(id)
    replaceFavs((prev) => prev.filter((x) => x !== id))
    replaceNotes((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    removeCopyCount(id)
  }, [removeCustom, replaceFavs, replaceNotes, removeCopyCount])

  const handleSaveNote = useCallback((text: string) => {
    if (!noteEntry) return
    setNote(noteEntry.id, text)
    pushToast(text.trim() ? t.noteSaved : t.noteCleared)
  }, [noteEntry, setNote, pushToast, t])

  // 批量导入：逐条写入自建条目并提示数量
  const handleBatchImport = useCallback((entries: CustomEntry[]) => {
    entries.forEach(addCustom)
    pushToast(fmt(t.importedToast, { n: entries.length, app: trAppLabel(appKey, locale) }))
  }, [addCustom, pushToast, t, appKey, locale])

  return { handleImportBackup, handleRemoveCustom, handleSaveNote, handleBatchImport }
}
