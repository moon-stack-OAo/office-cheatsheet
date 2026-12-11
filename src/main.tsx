import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import {AppProviders} from './context/AppProviders'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>,
)

// 仅生产环境注册：开发时不缓存，避免热更新被旧资源干扰
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('[PWA] Service Worker 注册失败', err)
    })
  })
}
