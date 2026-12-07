import { createContext, useContext } from 'react'

export type Lang = 'zh' | 'en'
export type Text = { zh: string; en: string }

export const LangContext = createContext<Lang>('zh')

/**
 * Copy is written for each language, not translated word for word.
 * `t('花园', 'Garden')` or `t(textObject)`.
 */
export function useT() {
  const lang = useContext(LangContext)
  function t(zh: string | Text, en?: string): string {
    if (typeof zh === 'object') return zh[lang]
    return lang === 'zh' ? zh : (en ?? zh)
  }
  return { t, lang, zh: lang === 'zh' }
}

const ZH_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']

/** 24 → 二十四, used for quiet vertical day counts. */
export function zhNumber(n: number): string {
  if (n < 10) return ZH_NUM[n]
  if (n < 20) return '十' + (n % 10 ? ZH_NUM[n % 10] : '')
  if (n < 100) return ZH_NUM[Math.floor(n / 10)] + '十' + (n % 10 ? ZH_NUM[n % 10] : '')
  if (n < 1000) {
    const h = ZH_NUM[Math.floor(n / 100)] + '百'
    const r = n % 100
    if (!r) return h
    if (r < 10) return h + '零' + ZH_NUM[r]
    return h + (r < 20 ? '一' : '') + zhNumber(r)
  }
  return String(n)
}

export function ordinalEn(n: number) {
  const words = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth']
  return words[n - 1] ?? `${n}th`
}

export function formatDate(at: string | number, lang: Lang) {
  const d = new Date(at)
  if (lang === 'zh') return `${d.getMonth() + 1}月${d.getDate()}日`
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** Days spent together — the count of companionship, not the plant's age. */
export function dayText(n: number): Text {
  return { zh: `相伴第${zhNumber(n)}日`, en: `Day ${n} together` }
}

/** Year of a seasonal plant, or bloom flush of a repeat bloomer. */
export function roundText(kind: 'once' | 'seasonal' | 'repeat', round: number): Text | null {
  if (kind === 'seasonal') return { zh: `第${zhNumber(round)}年`, en: `Year ${round}` }
  if (kind === 'repeat') return { zh: `第${zhNumber(round)}次花期`, en: `Bloom ${round}` }
  return null
}
