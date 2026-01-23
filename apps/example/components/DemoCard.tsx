'use client'

import { ReactNode } from 'react'

interface DemoCardProps {
  title: string
  description: string
  icon: string
  iconColorClass?: string
  badgeText: string
  badgeType?: 'a11y' | 'layout' | 'style' | 'ux'
  children: ReactNode
  className?: string
  overflowVisible?: boolean
}

export function DemoCard({
  title,
  description,
  icon,
  iconColorClass = 'bg-indigo-50 text-indigo-500',
  badgeText,
  badgeType = 'style',
  children,
  className = '',
  overflowVisible = false,
}: DemoCardProps) {
  const badgeClassMap = {
    a11y: 'badge-a11y',
    layout: 'badge-layout',
    style: 'badge-style',
    ux: 'badge-ux',
  }

  return (
    <div
      className={`card-base p-6 break-inside-avoid group ${overflowVisible ? 'overflow-visible z-10' : ''} ${className}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${iconColorClass}`}>
            <div className={`${icon} text-lg`}></div>
          </div>
          <h3 className="font-extrabold text-surface-950">{title}</h3>
        </div>
        <span className={`badge ${badgeClassMap[badgeType]}`}>{badgeText}</span>
      </div>
      <p className="text-sm text-surface-500 mb-6 leading-relaxed">{description}</p>
      {children}
    </div>
  )
}
