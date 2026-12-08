import { useState } from 'react'
import { LangContext, type Lang } from './petalya/i18n'
import { Petalya } from './petalya/Shell'
import { StoreProvider } from './petalya/store'

export default function App() {
  const [lang, setLang] = useState<Lang>('zh')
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
