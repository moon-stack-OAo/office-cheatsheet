import {CheckCircle2, X, XCircle} from 'lucide-react'
import {usePrefs} from '../context/PrefsContext'
import {useAppToast} from '../context/ToastContext'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  message: string
  type: ToastType
}

/** 自取 Toast / Prefs Context */
export default function Toast() {
  const { t } = usePrefs()
  const { toasts, dismissToast } = useAppToast()

  if (toasts.length === 0) return null
  return (
    <div className="toast-stack">
      {toasts.map((item) => (
        <div key={item.id} className={`toast ${item.type}`} role="status">
          {item.type === 'error' ? <XCircle size={16} strokeWidth={1.5} /> : <CheckCircle2 size={16} strokeWidth={1.5} />}
          <span>{item.message}</span>
          <button onClick={() => dismissToast(item.id)} title={t.close}><X size={14} strokeWidth={1.5} /></button>
        </div>
      ))}
    </div>
  )
}
