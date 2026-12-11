import {useMemo} from 'react'
import type {AppData, AppKey, Entry, ExportScope} from '../types'
import type {Locale} from '../i18n'
import type {ExportEntry} from '../utils/export'
import type {DailyEntry} from '../components/DailyPickModal'
import {fuzzyMatch} from '../utils/search'

export type ViewMode = 'card' | 'table' | 'compare'

interface Params {
  apps: AppData[]
  appKey: AppKey
  category: string
  query: string
  onlyFeatured: boolean
  priorityByFreq: boolean
  view: ViewMode
  scope: ExportScope
  locale: Locale
  favs: string[]
  custom: Array<Entry & { app: AppKey }>
  customCategories: Record<AppKey, string[]>
  copyCounts: Record<string, number>
  compareA: string
  compareB: string
}

/** 应用条目合并、分类筛选、搜索排序、导出范围与对比/焦点列表 */
export function useEntryFilters({
  apps, appKey, category, query, onlyFeatured, priorityByFreq,
  view, scope, locale, favs, custom, customCategories, copyCounts, compareA, compareB,
}: Params) {
  const allEntries = useMemo(
    () => apps.flatMap((app) => app.entries.map((entry) => ({ ...entry, app: app.key, appLabel: app.label }))),
    [apps],
  )

  // 每个应用各自的条目数（内置 + 该应用的自定义条目），供顶部 tab 分别显示
  const appCounts = useMemo(() => {
    const map: Partial<Record<AppKey, number>> = {}
    for (const a of apps) {
      map[a.key] = a.entries.length + custom.filter((c) => c.app === a.key).length
    }
    return map
  }, [apps, custom])

  const baseCategories = apps.find((a) => a.key === appKey)!.categories

  // 应用当前条目 = 内置 + 该应用的自定义条目
  const appEntries = useMemo(() => {
    const builtIn = apps.find((a) => a.key === appKey)?.entries ?? []
    const mine = custom.filter((c) => c.app === appKey)
    return [...builtIn, ...mine]
  }, [appKey, custom, apps])

  const app = useMemo(() => {
    const base = apps.find((a) => a.key === appKey)!
    const mine = custom.filter((c) => c.app === appKey)
    const declared = customCategories[appKey] ?? []
    const fromEntries = mine.map((m) => m.category)
    const extraCats = [...new Set([...declared, ...fromEntries])].filter((c) => !base.categories.includes(c))
    return { ...base, entries: appEntries, categories: [...base.categories, ...extraCats] }
  }, [appKey, appEntries, custom, customCategories, apps])

  const visibleSource = useMemo(
    () => (category === '我的收藏' ? appEntries.filter((e) => favs.includes(e.id)) : appEntries),
    [category, appEntries, favs],
  )

  // 分类 + 拼音/模糊/加权搜索（多词 AND，按分数排序），其它筛选条件保持不变
  const filtered = useMemo(() => {
    const q = query.trim()
    const matched = visibleSource
      .filter((e) => {
        if (category !== '全部' && category !== '我的收藏' && e.category !== category) return false
        if (onlyFeatured && !e.featured && !favs.includes(e.id)) return false
        return true
      })
      .map((entry) => ({ entry, score: q ? fuzzyMatch(q, entry, locale) : 1 }))
      .filter((item) => item.score > 0)
    if (q) matched.sort((a, b) => b.score - a.score)
    return matched.map((item) => item.entry)
  }, [visibleSource, category, onlyFeatured, favs, query, locale])

  // 高频优先：按复制次数降序，无记录的排在后面（其它筛选条件不变）
  const displayEntries = useMemo(() => {
    if (!priorityByFreq) return filtered
    return [...filtered].sort((a, b) => (copyCounts[b.id] ?? 0) - (copyCounts[a.id] ?? 0))
  }, [filtered, priorityByFreq, copyCounts])

  // 导出范围
  const exportEntries: ExportEntry[] = useMemo(() => {
    if (scope === 'all') {
      const customWithApp = custom.map(({ app: a, ...rest }) => ({
        ...rest, app: a, appLabel: apps.find((x) => x.key === a)?.label ?? a,
      }))
      return [...allEntries, ...customWithApp] as ExportEntry[]
    }
    return appEntries.map((e) => ({ ...e, app: appKey, appLabel: app.label }))
  }, [scope, appEntries, appKey, app.label, custom, allEntries, apps])

  // 今日速查候选：全部应用的内置条目 + 全部自建条目
  const dailyEntries = useMemo<DailyEntry[]>(() => {
    const mine = custom.map((c) => ({
      ...c,
      appLabel: apps.find((a) => a.key === c.app)?.label ?? c.app,
    }))
    return [...allEntries, ...mine]
  }, [custom, allEntries, apps])

  // 对比视图：默认取当前应用前两条不同条目
  const compareEntries = useMemo(() => {
    const a = appEntries.find((e) => e.id === compareA) ?? appEntries[0]
    const b = appEntries.find((e) => e.id === compareB) ?? appEntries.find((e) => e.id !== a?.id) ?? appEntries[1]
    return { a, b }
  }, [appEntries, compareA, compareB])

  // 键盘 j/k/Enter 的作用对象：卡片视图用列表，对比视图用两张卡片，表格视图不参与
  const focusEntries = useMemo<Entry[]>(() => {
    if (view === 'compare') return [compareEntries.a, compareEntries.b].filter((e): e is Entry => Boolean(e))
    if (view === 'card') return displayEntries
    return []
  }, [view, compareEntries, displayEntries])

  // 侧栏「我的收藏」徽章须与点击后实际显示一致：只统计当前应用内的收藏
  const favCount = appEntries.filter((e) => favs.includes(e.id)).length
  const totalCustom = custom.length

  return {
    appCounts,
    baseCategories,
    appEntries,
    app,
    filtered,
    displayEntries,
    exportEntries,
    dailyEntries,
    compareEntries,
    focusEntries,
    favCount,
    totalCustom,
  }
}
