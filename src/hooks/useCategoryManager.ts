import {useCallback, useState} from 'react'
import type {AppKey, Entry} from '../types'
import type {Dict} from '../i18n'
import {fmt} from '../i18n'
import type {ToastType} from '../components/Toast'

interface Params {
  appKey: AppKey
  /** 当前应用合并后的分类列表（内置 + 自定义） */
  appCategories: string[]
  category: string
  setCategory: (v: string) => void
  custom: Array<Entry & { app: AppKey }>
  addCategory: (app: AppKey, name: string) => void
  removeCategory: (app: AppKey, name: string) => void
  updateEntryCategory: (id: string, category: string) => void
  pushToast: (message: string, type?: ToastType) => void
  t: Dict
}

/** 新增 / 删除分类的 UI 状态与业务逻辑 */
export function useCategoryManager({
  appKey,
  appCategories,
  category,
  setCategory,
  custom,
  addCategory,
  removeCategory,
  updateEntryCategory,
  pushToast,
  t,
}: Params) {
  const [addingCategory, setAddingCategory] = useState(false)
  const [newCategory, setNewCategory] = useState('')

  const confirmAddCategory = useCallback(() => {
    const name = newCategory.trim()
    setAddingCategory(false)
    setNewCategory('')
    if (!name) return
    if (appCategories.includes(name)) {
      pushToast(fmt(t.existsToast, { c: name }), 'error')
      return
    }
    addCategory(appKey, name)
    pushToast(fmt(t.addedCatToast, { c: name }))
  }, [newCategory, appCategories, addCategory, appKey, pushToast, t])

  const handleDeleteCategory = useCallback((cat: string) => {
    const moving = custom.filter((c) => c.app === appKey && c.category === cat)
    moving.forEach((c) => updateEntryCategory(c.id, '自定义'))
    removeCategory(appKey, cat)
    if (category === cat) setCategory('全部')
    pushToast(fmt(t.deletedCatToast, { c: cat, n: moving.length }))
  }, [custom, appKey, updateEntryCategory, removeCategory, category, setCategory, pushToast, t])

  return {
    addingCategory,
    setAddingCategory,
    newCategory,
    setNewCategory,
    confirmAddCategory,
    handleDeleteCategory,
  }
}
