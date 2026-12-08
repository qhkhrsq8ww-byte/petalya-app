import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Petalya — 万物有时',
  description: 'Your Life. Your Bloom. A quiet botanical companion shaped by the rhythm of life.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hans">
      <body>{children}</body>
    </html>
  )
}
