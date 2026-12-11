import {useCallback, useState} from 'react'
import type {ToastItem, ToastType} from '../components/Toast'

/** Toast 队列：自动消失，可手动关闭 */
export function useToast(duration = 3200) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const pushToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    window.setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), duration)
  }, [duration])

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  return { toasts, pushToast, dismissToast }
}
