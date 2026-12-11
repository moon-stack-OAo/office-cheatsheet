import {Check, Info, Keyboard, Layers, Plus, Star, X} from 'lucide-react'
import type {BackupData, Entry} from '../types'
import {fmt, trCategory} from '../i18n'
import {usePrefs} from '../context/PrefsContext'
import DataBackupPanel from './DataBackupPanel'

interface Props {
  category: string
  appEntries: Entry[]
  appCategories: string[]
  baseCategories: string[]
  favCount: number
  filteredCount: number
  addingCategory: boolean
  newCategory: string
  onCategoryChange: (c: string) => void
  onDeleteCategory: (c: string) => void
  onAddingCategoryChange: (v: boolean) => void
  onNewCategoryChange: (v: string) => void
  onConfirmAddCategory: () => void
  onImportBackup: (data: BackupData) => void
  onOpenBatchImport: () => void
}

export default function Sidebar({
  category, appEntries, appCategories, baseCategories, favCount, filteredCount,
  addingCategory, newCategory,
  onCategoryChange, onDeleteCategory, onAddingCategoryChange, onNewCategoryChange,
  onConfirmAddCategory, onImportBackup, onOpenBatchImport,
}: Props) {
  const { t, locale } = usePrefs()

  return (
    <aside className="sidebar">
      <div className="sidebar-title"><Layers size={14} strokeWidth={1.5} /> {t.categories}</div>
      <button className={`cat-item ${category === '全部' ? 'active' : ''}`} onClick={() => onCategoryChange('全部')}>
        {t.all} <span className="cat-count">{appEntries.length}</span>
      </button>
      <button className={`cat-item fav-cat ${category === '我的收藏' ? 'active' : ''}`} onClick={() => onCategoryChange('我的收藏')}>
        <Star size={14} strokeWidth={1.5} fill={category === '我的收藏' ? 'currentColor' : 'none'} /> {t.favorites} <span className="cat-count">{favCount}</span>
      </button>
      <div className="sidebar-divider" />
      {appCategories.map((c) => {
        const isCustom = !baseCategories.includes(c)
        const count = appEntries.filter((e) => e.category === c).length
        return (
          <div key={c} className="cat-item-row">
            <button className={`cat-item ${category === c ? 'active' : ''}`} onClick={() => onCategoryChange(c)}>
              <span className="cat-name">{trCategory(c, locale)}</span>
              <span className="cat-count">{count}</span>
            </button>
            {isCustom && (
              <button className="cat-del" onClick={() => onDeleteCategory(c)} title={fmt(t.deleteCategoryTitle, { c: trCategory(c, locale) })}>
                <X size={12} strokeWidth={1.5} />
              </button>
            )}
          </div>
        )
      })}
      {addingCategory ? (
        <div className="cat-add-form">
          <input
            value={newCategory}
            onChange={(e) => onNewCategoryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onConfirmAddCategory()
              if (e.key === 'Escape') { onAddingCategoryChange(false); onNewCategoryChange('') }
            }}
            placeholder={t.categoryName}
            autoFocus
          />
          <button onClick={onConfirmAddCategory} title={t.confirm}><Check size={12} strokeWidth={1.5} /></button>
          <button onClick={() => { onAddingCategoryChange(false); onNewCategoryChange('') }} title={t.cancel}><X size={12} strokeWidth={1.5} /></button>
        </div>
      ) : (
        <button className="cat-item add-cat" onClick={() => onAddingCategoryChange(true)}>
          <Plus size={14} strokeWidth={1.5} /> {t.addCategory}
        </button>
      )}
      <div className="sidebar-divider" />
      <DataBackupPanel
        onImport={onImportBackup}
        onOpenBatchImport={onOpenBatchImport}
      />
      <div className="sidebar-foot">
        <Info size={14} strokeWidth={1.5} /> {fmt(t.sidebarFoot, { n: appEntries.length, m: filteredCount })}
      </div>
      <div className="sidebar-tip"><Keyboard size={12} strokeWidth={1.5} /> <kbd>/</kbd> {t.tipSearch} · <kbd>j</kbd>/<kbd>k</kbd> {t.tipSwitch} · <kbd>?</kbd> {t.tipHelp}</div>
    </aside>
  )
}
