import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/variables.css'
import './styles/global.css'
import './styles/components.css'
import './styles/battle.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// 生产环境注册 Service Worker，让 Android 上安装后能离线打开。
// APK 内用 ?inapp=1 跳过：资源由原生 WebView 从 assets 提供，不需要 SW 缓存。
const inApp = new URLSearchParams(window.location.search).has('inapp')
if (import.meta.env.PROD && !inApp && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // 注册失败不影响主功能
    })
  })
}
