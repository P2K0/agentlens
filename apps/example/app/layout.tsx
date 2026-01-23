import type { Metadata } from 'next'
import './globals.css'
import 'uno.css'

export const metadata: Metadata = {
  title: 'AgentLens 视觉靶场 - AI 辅助 UI 修复',
  description: 'AgentLens 示例应用：展示 AI 如何感知、定位并修复 Web 界面中的视觉缺陷。',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0',
  icons: {
    icon: [
      { url: '/logo.svg', type: 'image/svg+xml' },
      { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
    ],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="antialiased">
      <body className="min-h-screen bg-surface-50 font-sans selection:bg-brand-100 selection:text-brand-900">
        {children}
      </body>
    </html>
  )
}
