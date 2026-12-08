import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Petalya — A living botanical garden',
  description: 'A quiet botanical companion. Love yourself, love others, love life.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
