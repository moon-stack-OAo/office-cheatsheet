import type {CSSProperties} from 'react'
import {FileSpreadsheet, FileText, FolderOpen, Monitor, Plus, Presentation} from 'lucide-react'
import type {AppData, AppKey} from '../types'
import {fmt, trAppLabel, trAppSubtitle} from '../i18n'
import {usePrefs} from '../context/PrefsContext'

const APP_ICONS: Record<AppKey, typeof FileSpreadsheet> = {
  excel: FileSpreadsheet,
  word: FileText,
  ppt: Presentation,
  windows: Monitor,
  wps: FolderOpen,
}

interface Props {
  apps: AppData[]
  appKey: AppKey
  appCounts: Partial<Record<AppKey, number>>
  totalCustom: number
  onSwitchApp: (key: AppKey) => void
  onShowAdd: () => void
}

export default function AppTabs({
  apps, appKey, appCounts, totalCustom, onSwitchApp, onShowAdd,
}: Props) {
  const { locale, t } = usePrefs()

  return (
    <div className="app-tabs">
      {apps.map((a) => {
        const Icon = APP_ICONS[a.key]
        return (
          <button
            key={a.key}
            className={`app-tab ${appKey === a.key ? 'active' : ''}`}
            onClick={() => onSwitchApp(a.key)}
            style={{ '--accent': a.accent } as CSSProperties}
          >
            <span className="app-tab-icon"><Icon size={18} strokeWidth={1.5} /></span>
            <span className="app-tab-text">
              <strong>{trAppLabel(a.key, locale)}</strong>
              <small>{trAppSubtitle(a.key, locale)} · {fmt(t.countUnit, { n: appCounts[a.key] ?? 0 })}</small>
            </span>
          </button>
        )
      })}
      <button className="app-tab add-tab" onClick={onShowAdd} title={t.addCustomTitle}>
        <span className="app-tab-icon"><Plus size={18} strokeWidth={1.5} /></span>
        <span className="app-tab-text">
          <strong>{t.addEntry}</strong>
          <small>{fmt(t.customTabHint, { n: totalCustom })}</small>
        </span>
      </button>
    </div>
  )
}
