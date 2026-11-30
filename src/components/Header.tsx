import { useEffect, useState } from 'react'
import type { View } from '../types/view'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface HeaderProps {
  view: View
  onView: (view: View) => void
  query: string
  onQuery: (query: string) => void
}

const tabs: { key: View; label: string }[] = [
  { key: 'catalog', label: '图鉴' },
  { key: 'timeline', label: '时间线' },
  { key: 'compare', label: '对比' },
  { key: 'battle', label: '对战' },
]

export function Header({ view, onView, query, onQuery }: HeaderProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const install = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') setInstalled(true)
    setInstallPrompt(null)
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__brand">
          <div>
            <h1>坦克图鉴</h1>
            <span className="site-header__sub">TANK ATLAS · 1915 — PRESENT</span>
          </div>
          {installPrompt && !installed && (
            <button className="install-btn" onClick={install} aria-label="安装为手机应用">
              📲 安装
            </button>
          )}
        </div>
        <nav className="tabs" aria-label="视图切换">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`tab ${view === tab.key ? 'tab--active' : ''}`}
              onClick={() => onView(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <input
          className="search-input"
          type="search"
          placeholder="搜索名称、国家、特点…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          aria-label="搜索坦克"
        />
      </div>
    </header>
  )
}
