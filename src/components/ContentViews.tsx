import {Columns2, Search} from 'lucide-react'
import type {Entry} from '../types'
import {fmt, trCategory} from '../i18n'
import {highlight} from '../utils/highlight'
import type {ViewMode} from '../hooks/useEntryFilters'
import {usePrefs} from '../context/PrefsContext'
import {useUserData} from '../context/UserDataContext'
import EntryCard from './EntryCard'

interface Props {
  category: string
  view: ViewMode
  appEntries: Entry[]
  filtered: Entry[]
  displayEntries: Entry[]
  compareEntries: { a?: Entry; b?: Entry }
  favCount: number
  focusIndex: number
  onRemoveCustom?: (id: string) => void
  onEditNote: (entry: Entry) => void
  onCompareAChange: (id: string) => void
  onCompareBChange: (id: string) => void
  onResetFilters: () => void
}

export default function ContentViews({
  category, view, appEntries, filtered, displayEntries, compareEntries,
  favCount, focusIndex,
  onRemoveCustom, onEditNote,
  onCompareAChange, onCompareBChange, onResetFilters,
}: Props) {
  const { t, locale } = usePrefs()
  const { entryNotes, copyCounts, isFav, toggle, recordCopy } = useUserData()

  const renderCompareCard = (entry: Entry | undefined, index: number) => {
    if (!entry) return null
    return (
      <EntryCard
        key={entry.id}
        cardId={`entry-card-${index}`}
        focused={focusIndex === index}
        entry={entry}
        isFav={isFav(entry.id)}
        onToggleFav={() => toggle(entry.id)}
        onRemove={entry.custom && onRemoveCustom ? () => onRemoveCustom(entry.id) : undefined}
        personalNote={entryNotes[entry.id]}
        copyCount={copyCounts[entry.id] ?? 0}
        onEditNote={() => onEditNote(entry)}
        onCopy={() => recordCopy(entry.id)}
      />
    )
  }

  return (
    <main className="content">
      <div className="content-head">
        <div>
          <h2>{category === '全部' ? t.allEntriesTitle : trCategory(category, locale)}</h2>
          <p>{category === '我的收藏' ? t.favDesc : t.defaultDesc}</p>
        </div>
        {view !== 'compare' && <div className="result-badge">{fmt(t.resultBadge, { n: filtered.length })}</div>}
      </div>

      {view === 'compare' ? (
        appEntries.length === 0 ? (
          <div className="empty-state">
            <Columns2 size={32} strokeWidth={1.5} />
            <h3>{t.emptyCompareTitle}</h3>
            <p>{t.emptyCompareDesc}</p>
          </div>
        ) : (
          <div className="compare-view">
            <div className="compare-pickers">
              <label>
                <span>{t.itemA}</span>
                <select value={compareEntries.a?.id ?? ''} onChange={(e) => onCompareAChange(e.target.value)}>
                  {appEntries.map((en) => <option key={en.id} value={en.id}>{en.name}</option>)}
                </select>
              </label>
              <span className="compare-vs">VS</span>
              <label>
                <span>{t.itemB}</span>
                <select value={compareEntries.b?.id ?? ''} onChange={(e) => onCompareBChange(e.target.value)}>
                  {appEntries.map((en) => <option key={en.id} value={en.id}>{en.name}</option>)}
                </select>
              </label>
            </div>
            <div className="compare-grid">
              {renderCompareCard(compareEntries.a, 0)}
              {renderCompareCard(compareEntries.b, 1)}
            </div>
          </div>
        )
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Search size={32} strokeWidth={1.5} />
          <h3>{category === '我的收藏' && favCount === 0 ? t.emptyFavTitle : t.emptySearchTitle}</h3>
          <p>{category === '我的收藏' && favCount === 0 ? t.emptyFavDesc : t.emptySearchDesc}</p>
          <button className="btn" onClick={onResetFilters}>{t.viewAll}</button>
        </div>
      ) : view === 'card' ? (
        <div className="card-grid">
          {displayEntries.map((e, i) => (
            <EntryCard
              key={e.id}
              cardId={`entry-card-${i}`}
              focused={focusIndex === i}
              entry={e}
              isFav={isFav(e.id)}
              onToggleFav={() => toggle(e.id)}
              onRemove={e.custom && onRemoveCustom ? () => onRemoveCustom(e.id) : undefined}
              personalNote={entryNotes[e.id]}
              copyCount={copyCounts[e.id] ?? 0}
              onEditNote={() => onEditNote(e)}
              onCopy={() => recordCopy(e.id)}
            />
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>{t.thName}</th><th>{t.thCategory}</th><th>{t.thPurpose}</th><th>{t.thSyntax}</th><th>{t.thExample}</th><th>{t.thNote}</th></tr>
            </thead>
            <tbody>
              {displayEntries.map((e) => (
                <tr key={e.id}>
                  <td><strong>{e.name}</strong>{e.badge && <span className="entry-badge sm">{e.badge}</span>}{(copyCounts[e.id] ?? 0) > 0 && <span className="copy-badge sm">×{copyCounts[e.id]}</span>}</td>
                  <td><span className="table-cat">{trCategory(e.category, locale)}</span></td>
                  <td>{e.purpose}</td>
                  <td><code dangerouslySetInnerHTML={{ __html: highlight(e.syntax) }} /></td>
                  <td><code dangerouslySetInnerHTML={{ __html: highlight(e.example) }} /></td>
                  <td>{e.note ?? ''}{entryNotes[e.id] && <div className="table-personal-note">{t.personalNoteLabel}{entryNotes[e.id]}</div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
