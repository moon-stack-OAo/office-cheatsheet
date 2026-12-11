import type {ReactNode} from 'react'
import {PrefsProvider} from './PrefsContext'
import {ToastProvider} from './ToastContext'
import {UserDataProvider} from './UserDataContext'

/** 应用级 Context 嵌套：偏好 → 用户数据 → Toast */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PrefsProvider>
      <UserDataProvider>
        <ToastProvider>{children}</ToastProvider>
      </UserDataProvider>
    </PrefsProvider>
  )
}
