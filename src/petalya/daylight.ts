import { createContext, useContext, useEffect, useState } from 'react'

/**
 * The garden follows the viewer's own clock: the light on the wall,
 * the length and depth of the plant's shadow, and the warmth of the air.
 */
export type Daylight = {
  name: 'morning' | 'day' | 'golden' | 'night'
  veil: string
  veilBlend: 'soft-light' | 'multiply'
  shadow: { x: number; y: number; opacity: number; blur: number }
  light: number
}

export function daylightFor(hour: number): Daylight {
  if (hour >= 5 && hour < 10)
    return {
      name: 'morning',
      veil: 'rgba(214, 226, 222, 0.32)',
      veilBlend: 'soft-light',
      shadow: { x: 7, y: 1.2, opacity: 0.16, blur: 5 },
      light: 0.9,
    }
  if (hour >= 10 && hour < 16)
    return {
      name: 'day',
      veil: 'rgba(255, 246, 228, 0.0)',
      veilBlend: 'soft-light',
      shadow: { x: 4, y: 1.6, opacity: 0.2, blur: 3.5 },
      light: 1,
    }
  if (hour >= 16 && hour < 19)
    return {
      name: 'golden',
      veil: 'rgba(236, 160, 92, 0.3)',
      veilBlend: 'soft-light',
      shadow: { x: 9, y: 0.8, opacity: 0.24, blur: 4.5 },
      light: 1.1,
    }
  return {
    name: 'night',
    veil: 'rgba(128, 116, 138, 0.34)',
    veilBlend: 'multiply',
    shadow: { x: 3, y: 1, opacity: 0.08, blur: 8 },
    light: 0.45,
  }
}

export function useDaylight(): Daylight {
  const [hour, setHour] = useState(() => new Date().getHours())
  useEffect(() => {
    const id = window.setInterval(() => setHour(new Date().getHours()), 5 * 60 * 1000)
    return () => window.clearInterval(id)
  }, [])
  return daylightFor(hour)
}

export const DaylightContext = createContext<Daylight>(daylightFor(12))
/** The room's light, shared by every screen. */
export const useLight = () => useContext(DaylightContext)
