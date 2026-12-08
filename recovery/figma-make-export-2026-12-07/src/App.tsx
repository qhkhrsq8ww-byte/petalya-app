'use client'

import { useEffect, useState } from 'react'
import { LangContext, type Lang } from './petalya/i18n'
import { Petalya } from './petalya/Shell'
import { StoreProvider } from './petalya/store'

const LANG_STORAGE_KEY = 'petalya.demo.language.v1'

function App() {
  const [lang, setLang] = useState<Lang>('zh')
  const [langHydrated, setLangHydrated] = useState(false)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
      if (saved === 'zh' || saved === 'en') setLang(saved)
    } catch {
      // Language storage is optional; default to Chinese when unavailable.
    } finally {
      setLangHydrated(true)
    }
  }, [])
  useEffect(() => {
    if (!langHydrated) return
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang)
    } catch {
      // Keep language switching available even when storage is blocked.
    }
  }, [lang, langHydrated])
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])
  return (
    <LangContext.Provider value={lang}>
      <StoreProvider scenario="new" lang={lang} setLang={setLang}>
        <main className="h-[100dvh] w-full">
          <Petalya />
        </main>
      </StoreProvider>
    </LangContext.Provider>
  )
}

export default App
