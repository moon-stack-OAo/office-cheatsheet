import {CircleHelp, Columns2, History, LayoutGrid, List, Search, Trash2, X} from 'lucide-react'
import type {Ref} from 'react'
import type {AppKey} from '../types'
import {fmt, trAppLabel} from '../i18n'
import type {ViewMode} from '../hooks/useEntryFilters'
import {usePrefs} from '../context/PrefsContext'
import {useUserData} from '../context/UserDataContext'

interface Props {
  appKey: AppKey
  query: string
  showHistory: boolean
  onlyFeatured: boolean
  priorityByFreq: boolean
  view: ViewMode
  searchRef: Ref<HTMLInputElement>
  onQueryChange: (q: string) => void
  onCommitSearch: (term: string) => void
  onShowHistory: (v: boolean | ((prev: boolean) => boolean)) => void
  onOnlyFeaturedChange: (v: boolean) => void
  onPriorityByFreqChange: (v: boolean) => void
  onViewChange: (v: ViewMode) => void
  onShowHelp: () => void
}

export default function Toolbar({
  appKey, query, showHistory, onlyFeatured, priorityByFreq, view,
  searchRef, onQueryChange, onCommitSearch, onShowHistory,
  onOnlyFeaturedChange, onPriorityByFreqChange, onViewChange, onShowHelp,
}: Props) {
  const { t, locale } = usePrefs()
  const { history, clearHistory } = useUserData()

  return (
    <div className="toolbar">
      <div className="search-wrap">
        <div className="search-box">
          <Search size={16} strokeWidth={1.5} />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => onShowHistory(true)}
            onBlur={() => setTimeout(() => onShowHistory(false), 150)}
            onKeyDown={(e) => { if (e.key === 'Enter') onCommitSearch(query) }}
            placeholder={fmt(t.searchPlaceholder, { app: trAppLabel(appKey, locale) })}
          />
          {query && <button onClick={() => onQueryChange('')} title={t.clear}><X size={14} strokeWidth={1.5} /></button>}
          {history.length > 0 && (
            <button className="history-trigger" onMouseDown={(e) => e.preventDefault()} onClick={() => onShowHistory((v) => !v)} title={t.history}>
              <History size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
        {showHistory && history.length > 0 && (
          <div className="history-menu">
            <div className="history-head">
              <span><History size={14} strokeWidth={1.5} /> {t.recentSearch}</span>
              <button onClick={clearHistory}><Trash2 size={14} strokeWidth={1.5} /> {t.clear}</button>
            </div>
            {history.map((h) => (
              <button key={h} className="history-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { onCommitSearch(h); onShowHistory(false) }}>
                <Search size={12} strokeWidth={1.5} /> {h}
              </button>
            ))}
          </div>
        )}
      </div>
      <label className="toggle">
        <input type="checkbox" checked={onlyFeatured} onChange={(e) => onOnlyFeaturedChange(e.target.checked)} />
        <span>{t.onlyFeatured}</span>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={priorityByFreq} onChange={(e) => onPriorityByFreqChange(e.target.checked)} />
        <span>{t.highFreqFirst}</span>
      </label>
      <div className="view-switch">
        <button className={view === 'card' ? 'active' : ''} onClick={() => onViewChange('card')} title={t.cardView}><LayoutGrid size={16} strokeWidth={1.5} /></button>
        <button className={view === 'table' ? 'active' : ''} onClick={() => onViewChange('table')} title={t.tableView}><List size={16} strokeWidth={1.5} /></button>
        <button className={view === 'compare' ? 'active' : ''} onClick={() => onViewChange('compare')} title={t.compareView}><Columns2 size={16} strokeWidth={1.5} /></button>
      </div>
      <button className="icon-btn theme-btn help-trigger" onClick={onShowHelp} title={t.helpTitle}>
        <CircleHelp size={16} strokeWidth={1.5} />
      </button>
    </div>
  )
}
