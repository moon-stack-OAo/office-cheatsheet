import {useCallback} from 'react'
import type {Entry} from '../types'
import {fmt} from '../i18n'
import {usePrefs} from '../context/PrefsContext'
import {useUserData} from '../context/UserDataContext'
import {useAppToast} from '../context/ToastContext'

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
}

/** 复制条目写法，并记录频次、弹出提示 */
export function useClipboard() {
  const { t } = usePrefs()
  const { recordCopy } = useUserData()
  const { pushToast } = useAppToast()

  const copySyntax = useCallback(async (entry: Entry) => {
    await writeClipboard(entry.syntax)
    recordCopy(entry.id)
    pushToast(fmt(t.copyToast, { name: entry.name }))
  }, [recordCopy, pushToast, t])

  return { copySyntax }
}
