import {createContext, useContext, useMemo, type ReactNode} from 'react'
import type {ToastItem, ToastType} from '../components/Toast'
import {useToast} from '../hooks/useToast'

type ToastContextValue = {
  toasts: ToastItem[]
  pushToast: (message: string, type?: ToastType) => void
  dismissToast: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

/** 全局 Toast 队列 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, pushToast, dismissToast } = useToast()

  const value = useMemo(
    () => ({ toasts, pushToast, dismissToast }),
    [toasts, pushToast, dismissToast],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

/** 避免与 hooks/useToast 同名冲突 */
export function useAppToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useAppToast must be used within ToastProvider')
  return ctx
}
