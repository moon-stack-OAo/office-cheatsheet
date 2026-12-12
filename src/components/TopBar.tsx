import {ArrowLeft, CalendarDays, Maximize2, Moon, Sun} from 'lucide-react'
import type {ExportScope} from '../types'
import type {ExportEntry} from '../utils/export'
import {usePrefs} from '../context/PrefsContext'
import BrandMark from './BrandMark'
import ExportMenu from './ExportMenu'

interface Props {
  scope: ExportScope
  exportEntries: ExportEntry[]
  onScopeChange: (scope: ExportScope) => void
  onShowDaily: () => void
  onEnterImmersive: () => void
}

export default function TopBar({
  scope, exportEntries,
  onScopeChange, onShowDaily, onEnterImmersive,
}: Props) {
  const { t, locale, theme, toggleLocale, toggleTheme } = usePrefs()
  const showPortal = window.location.hostname.replace(/\.$/, '').endsWith('.frdmworks.xyz')

  return (
    <header className="topbar">
      <div className="brand">
        {showPortal && (
          <a className="portal-link" href="https://frdmworks.xyz/" aria-label={t.backToPortal} title={t.backToPortal}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span>FRDM Works</span>
          </a>
        )}
        <BrandMark />
        <div>
          <h1>{t.brandTitle}</h1>
          <p>{t.brandSubtitle}</p>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="scope-picker">
          <span>{t.exportScope}</span>
          <select value={scope} onChange={(e) => onScopeChange(e.target.value as ExportScope)}>
            <option value="filtered">{t.scopeCurrent}</option>
            <option value="all">{t.scopeAll}</option>
          </select>
        </div>
        <button className="btn daily-trigger" onClick={onShowDaily} title={t.dailyTitle}>
          <CalendarDays size={16} strokeWidth={1.5} /> {t.daily}
        </button>
        <button className="icon-btn lang-btn" onClick={toggleLocale} title={t.languageTitle}>
          {locale === 'zh' ? 'EN' : '中'}
        </button>
        <button className="icon-btn theme-btn" onClick={toggleTheme} title={theme === 'dark' ? t.themeToLight : t.themeToDark}>
          {theme === 'dark' ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
        </button>
        <button className="icon-btn theme-btn" onClick={onEnterImmersive} title={t.immersiveTitle}>
          <Maximize2 size={16} strokeWidth={1.5} />
        </button>
        <ExportMenu entries={exportEntries} />
      </div>
    </header>
  )
}
