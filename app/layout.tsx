import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Petalya — A quiet place to grow',
  description: 'Love yourself · Love others · Love life.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
