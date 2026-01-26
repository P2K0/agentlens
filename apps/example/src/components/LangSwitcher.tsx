'use client'

import { useState, useRef } from 'react'
import { useClickAway } from 'ahooks'
import { Language } from '@/types'

interface LangSwitcherProps {
	readonly currentLang: Language
	readonly onSelect: (lang: Language) => void
}

export function LangSwitcher({ currentLang, onSelect }: LangSwitcherProps) {
	const [isOpen, setIsOpen] = useState(false)
	const containerRef = useRef<HTMLDivElement>(null)

	useClickAway(() => setIsOpen(false), containerRef)

	const languages = [
		{ key: Language.ZH, label: '简体中文', icon: '中' },
		{ key: Language.EN, label: 'English', icon: 'En' },
	]

	return (
		<div className="relative" ref={containerRef}>
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="w-10 h-10 flex items-center justify-center rounded-full bg-white/60 backdrop-blur-xl border border-white/40 text-surface-600 hover:text-brand-600 hover:border-brand-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 group"
				title="Switch Language"
			>
				<div className="i-lucide-languages text-xl group-hover:rotate-12 transition-transform duration-500"></div>
			</button>

			{isOpen && (
				<div className="absolute right-0 mt-3 w-48 bg-white/95 backdrop-blur-2xl border border-surface-100 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-2xl p-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-300 origin-top-right ring-1 ring-black/5">
					<div className="px-3 py-2 text-[10px] font-bold text-surface-400 uppercase tracking-widest border-b border-surface-50 mb-1">
						Select Language
					</div>
					<div className="flex flex-col gap-1">
						{languages.map((lang) => (
							<button
								key={lang.key}
								onClick={() => {
									onSelect(lang.key)
									setIsOpen(false)
								}}
								className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group/item ${
									currentLang === lang.key
										? 'bg-brand-50/50 text-brand-600'
										: 'text-surface-600 hover:bg-surface-50 hover:text-brand-500'
								}`}
							>
								<div className="flex items-center gap-2.5">
									<div
										className={`w-6 h-6 flex items-center justify-center rounded-md text-[10px] font-bold border ${currentLang === lang.key ? 'bg-brand-500 text-white border-brand-500' : 'bg-surface-100 text-surface-400 border-surface-200 group-hover/item:border-brand-200 group-hover/item:text-brand-400'}`}
									>
										{lang.icon}
									</div>
									{lang.label}
								</div>
								{currentLang === lang.key && (
									<div className="i-lucide-check text-base animate-in zoom-in duration-300"></div>
								)}
							</button>
						))}
					</div>
				</div>
			)}
		</div>
	)
}
