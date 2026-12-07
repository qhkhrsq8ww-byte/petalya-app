'use client'

import { useEffect, useState } from 'react'
import { Exhibition } from './petalya/Exhibition'
import { LangContext, type Lang } from './petalya/i18n'
import { Petalya } from './petalya/Shell'
import { StoreProvider } from './petalya/store'

function useWide() {
  const q = '(min-width: 760px)'
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

export default function App() {
  const wide = useWide()
  const [lang, setLang] = useState<Lang>('zh')
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])
  return (
    <LangContext.Provider value={lang}>
      <StoreProvider scenario="new" lang={lang} setLang={setLang}>
        {wide ? (
          <Exhibition>
            <Petalya />
          </Exhibition>
        ) : (
          <main className="h-[100dvh] w-full">
            <Petalya />
          </main>
        )}
      </StoreProvider>
    </LangContext.Provider>
  )
}
