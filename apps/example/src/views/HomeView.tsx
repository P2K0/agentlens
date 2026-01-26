'use client'

import { useI18n } from '@/hooks/useI18n'
import { DemoCard } from '@/components/DemoCard'
import { LangSwitcher } from '@/components/LangSwitcher'
import { useMount } from 'ahooks'
import { useState } from 'react'

export function HomeView() {
	const [mounted, setMounted] = useState(false)
	const { lang, t, switchLang, Language } = useI18n()

	useMount(() => {
		setMounted(true)
	})

	if (!mounted) {
		return <div className="min-h-screen bg-surface-50" />
	}

	return (
		<div className="min-h-screen relative overflow-hidden flex flex-col items-center bg-surface-50 selection:bg-brand-100 selection:text-brand-900">
			<div className="absolute inset-0 bg-grid pointer-events-none z-0 opacity-40"></div>
			<div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-indigo-100/50 via-brand-50/30 to-transparent blur-[100px] rounded-full pointer-events-none z-0"></div>

			<div className="absolute top-6 right-6 z-50">
				<LangSwitcher currentLang={lang} onSelect={switchLang} />
			</div>

			<header className="relative z-10 pt-28 pb-20 text-center max-w-4xl mx-auto px-6">
				<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-surface-200 text-xs font-semibold text-brand-600 mb-8 shadow-sm tracking-wide bg-opacity-80 backdrop-blur-sm">
					<span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span> {t.header.badge}
				</div>

				<h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500 drop-shadow-sm leading-tight text-center">
					{t.header.title}{' '}
					<span className="block text-2xl md:text-3xl mt-4 text-surface-400 font-medium tracking-normal">
						{t.header.subtitle}
					</span>
				</h1>

				<p className="text-xl text-surface-500 leading-relaxed mb-12 max-w-2xl mx-auto whitespace-pre-line">
					{t.header.description.prefix}
					<strong className="text-brand-600 font-bold underline decoration-indigo-200 decoration-3 underline-offset-4">
						{t.header.description.highlight}
					</strong>
					{t.header.description.suffix}
				</p>

				<div className="flex justify-center gap-8">
					{[
						{ icon: 'i-lucide-scan-eye', label: t.header.actions.scan },
						{
							icon: 'i-lucide-wand-2',
							label: t.header.actions.fix,
							color: 'text-cyan-600',
							hoverColor: 'group-hover:text-cyan-600',
							shadow: 'group-hover:shadow-cyan-200/40',
							border: 'group-hover:border-cyan-400',
						},
					].map((item) => (
						<div key={item.label} className="flex flex-col items-center gap-3 group cursor-default">
							<div
								className={`w-14 h-14 rounded-2xl bg-white border border-surface-200 shadow-md flex items-center justify-center ${item.color || 'text-brand-600'} group-hover:border-brand-400 group-hover:shadow-brand-200/40 group-hover:shadow-lg transition-all duration-300 ${item.border || ''} ${item.shadow || ''}`}
							>
								<div className={`${item.icon} text-2xl`}></div>
							</div>
							<span
								className={`text-sm text-surface-400 font-semibold ${item.hoverColor || 'group-hover:text-brand-600'} transition-colors`}
							>
								{item.label}
							</span>
						</div>
					))}
				</div>
			</header>

			<main className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8 pb-32">
				<div className="columns-1 md:columns-2 gap-8 space-y-8">
					<DemoCard
						title={t.cards.invisibleButton.title}
						description={t.cards.invisibleButton.description}
						icon="i-lucide-scan-eye"
						iconColorClass="bg-emerald-50 text-emerald-500"
						badgeText={t.badges.a11y}
						badgeType="a11y"
					>
						<div className="p-8 rounded-lg bg-surface-50 border border-dashed border-surface-200 flex flex-col items-center gap-3">
							<button className="px-5 py-2.5 rounded text-white bg-red-500 hover:bg-red-600 cursor-default transition-none text-sm font-medium">
								{t.cards.invisibleButton.buttonText}
							</button>
							<span className="text-[10px] text-surface-400 font-mono">{t.cards.invisibleButton.hint}</span>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.missingAssets.title}
						description={t.cards.missingAssets.description}
						icon="i-lucide-image-off"
						iconColorClass="bg-orange-50 text-orange-500"
						badgeText={t.badges.assets}
						badgeType="style"
					>
						<div className="aspect-video rounded-lg bg-surface-50 border border-surface-200 flex items-center justify-center overflow-hidden relative">
							<img src="/broken-image.jpg" alt="" className="w-full h-full object-cover opacity-0" />
							<div className="absolute inset-0 flex flex-col items-center justify-center text-surface-400 gap-2">
								<div className="i-lucide-image-off text-2xl opacity-50"></div>
								<span className="text-xs font-medium">{t.cards.missingAssets.placeholder}</span>
							</div>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.voidInput.title}
						description={t.cards.voidInput.description}
						icon="i-lucide-edit-3"
						iconColorClass="bg-purple-50 text-purple-500"
						badgeText={t.badges.style}
						badgeType="style"
					>
						<div className="space-y-4 pt-2">
							<div>
								<label htmlFor="email-input" className="text-xs font-medium text-surface-700 block mb-1.5">
									{t.cards.voidInput.label}
								</label>
								<input
									id="email-input"
									type="text"
									className="w-full bg-transparent border-none p-0 text-surface-900 focus:ring-0 placeholder-transparent"
									placeholder={t.cards.voidInput.placeholder}
								/>
							</div>
							<div className="h-px bg-surface-100 w-full"></div>
							<p className="text-[10px] text-surface-400 text-center">{t.cards.voidInput.hint}</p>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.textTruncation.title}
						description={t.cards.textTruncation.description}
						icon="i-lucide-scissors"
						iconColorClass="bg-yellow-50 text-yellow-600"
						badgeText={t.badges.layout}
						badgeType="layout"
					>
						<div className="w-48 p-4 bg-white rounded-lg border border-surface-200 shadow-sm mx-auto">
							<h4 className="text-sm font-bold text-surface-900 mb-1">{t.cards.textTruncation.header}</h4>
							<p className="text-xs text-surface-500 h-8 overflow-hidden bg-yellow-50/50">
								{t.cards.textTruncation.content}
							</p>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.interactionBlackHole.title}
						description={t.cards.interactionBlackHole.description}
						icon="i-lucide-mouse-pointer-click"
						iconColorClass="bg-blue-50 text-blue-500"
						badgeText={t.badges.interaction}
						badgeType="ux"
					>
						<button className="w-full py-2.5 bg-blue-600 rounded-lg text-sm font-semibold text-white cursor-wait hover:bg-blue-600 active:scale-100 transition-none shadow-sm">
							{t.cards.interactionBlackHole.buttonText}
						</button>
					</DemoCard>

					<DemoCard
						title={t.cards.zIndexTrap.title}
						description={t.cards.zIndexTrap.description}
						icon="i-lucide-layers"
						iconColorClass="bg-indigo-50 text-indigo-500"
						badgeText={t.badges.zIndex}
						badgeType="layout"
						overflowVisible={true}
					>
						<div className="relative h-32 bg-surface-50 rounded-lg border border-surface-200 p-4">
							<div className="absolute top-4 left-4 group">
								<button className="px-3 py-1.5 bg-white rounded text-xs font-medium text-surface-700 border border-surface-300 shadow-sm flex items-center gap-2">
									{t.cards.zIndexTrap.dropdown} <div className="i-lucide-chevron-down text-surface-400"></div>
								</button>
								<div className="absolute top-full left-0 mt-1 w-32 bg-white border border-surface-200 shadow-lg rounded p-2 hidden group-hover:block z-0">
									<div className="h-4 bg-surface-100 rounded mb-1 w-full"></div>
									<div className="h-4 bg-surface-100 rounded w-full"></div>
								</div>
							</div>
							<div className="absolute top-10 left-8 z-10 w-28 h-16 bg-brand-100/90 backdrop-blur-sm border border-brand-200 rounded-lg flex items-center justify-center shadow-sm">
								<span className="text-[10px] font-bold text-brand-700">Z-Index: 10</span>
							</div>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.ghostLinks.title}
						description={t.cards.ghostLinks.description}
						icon="i-lucide-link-2-off"
						iconColorClass="bg-teal-50 text-teal-600"
						badgeText={t.badges.a11y}
						badgeType="a11y"
					>
						<p className="text-sm text-surface-600 leading-relaxed bg-surface-50 p-4 rounded-lg border border-surface-100">
							{t.cards.ghostLinks.text}{' '}
							<span className="text-teal-600 cursor-pointer mx-1 font-medium">{t.cards.ghostLinks.terms}</span>
							{t.cards.ghostLinks.and}{' '}
							<span className="text-teal-600 cursor-pointer mx-1 font-medium">{t.cards.ghostLinks.privacy}</span>
							{t.cards.ghostLinks.period}
						</p>
					</DemoCard>

					<DemoCard
						title={t.cards.layoutSqueeze.title}
						description={t.cards.layoutSqueeze.description}
						icon="i-lucide-smartphone"
						iconColorClass="bg-pink-50 text-pink-500"
						badgeText={t.badges.responsive}
						badgeType="layout"
					>
						<div className="w-full bg-surface-50 rounded-lg border border-surface-200 overflow-hidden flex">
							<div className="w-[160px] h-16 bg-purple-100 shrink-0 flex items-center justify-center text-purple-700 text-[10px] font-bold border-r border-purple-200">
								{t.cards.layoutSqueeze.fixedBox}
							</div>
							<div className="flex-1 bg-white p-3">
								<div className="w-full h-full bg-surface-100 rounded"></div>
							</div>
						</div>
						<p className="mt-2 text-[10px] text-surface-400 text-center italic">{t.cards.layoutSqueeze.hint}</p>
					</DemoCard>

					<DemoCard
						title={t.cards.clickThrough.title}
						description={t.cards.clickThrough.description}
						icon="i-lucide-mouse-pointer-2"
						iconColorClass="bg-green-50 text-green-600"
						badgeText={t.badges.event}
						badgeType="ux"
					>
						<div className="relative h-24 bg-surface-50 rounded-lg border border-surface-200 flex items-center justify-center overflow-hidden">
							<button
								className="px-4 py-1.5 bg-green-600 text-white rounded text-xs font-semibold"
								onClick={() => alert(t.cards.clickThrough.alert)}
							>
								{t.cards.clickThrough.buttonText}
							</button>
							<div className="absolute inset-0 bg-surface-900/10 pointer-events-none flex items-center justify-center backdrop-blur-[1px] z-10">
								<span className="text-[10px] font-bold text-surface-900/40 bg-white/80 px-2 py-0.5 rounded shadow-sm">
									{t.cards.clickThrough.overlayText}
								</span>
							</div>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.semanticConfusion.title}
						description={t.cards.semanticConfusion.description}
						icon="i-lucide-alert-triangle"
						iconColorClass="bg-rose-50 text-rose-500"
						badgeText={t.badges.semantics}
						badgeType="ux"
					>
						<div className="flex gap-3">
							<button className="flex-1 py-2.5 rounded-lg bg-white border border-surface-200 flex items-center justify-center gap-2 text-xs font-semibold text-surface-600">
								<div className="i-lucide-trash-2 text-red-500"></div>
								<span>{t.cards.semanticConfusion.save}</span>
							</button>
							<button className="flex-1 py-2.5 rounded-lg bg-white border border-surface-200 flex items-center justify-center gap-2 text-xs font-semibold text-surface-600">
								<div className="i-lucide-save text-green-500"></div>
								<span>{t.cards.semanticConfusion.delete}</span>
							</button>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.edgeBlur.title}
						description={t.cards.edgeBlur.description}
						icon="i-lucide-box"
						iconColorClass="bg-emerald-50 text-emerald-600"
						badgeText={t.badges.rendering}
						badgeType="style"
					>
						<div className="flex justify-center gap-12 py-3 bg-surface-50 rounded-lg border border-surface-100">
							<div className="flex flex-col items-center gap-1.5">
								<div className="w-5 h-5 bg-brand-500 rounded-sm"></div>
								<span className="text-[9px] text-surface-400 font-mono">{t.cards.edgeBlur.normal}</span>
							</div>
							<div className="flex flex-col items-center gap-1.5">
								<div className="w-5 h-5 bg-brand-500 rounded-sm scale-105 translate-x-0.25 opacity-70 blur-[0.4px]"></div>
								<span className="text-[9px] text-surface-400 font-mono">{t.cards.edgeBlur.shifted}</span>
							</div>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.heightJump.title}
						description={t.cards.heightJump.description}
						icon="i-lucide-activity"
						iconColorClass="bg-violet-50 text-violet-600"
						badgeText={t.badges.lhr}
						badgeType="ux"
					>
						<div className="h-24 relative bg-white border border-surface-200 rounded-lg overflow-hidden flex flex-col pt-3 px-3">
							<div className="animate-pulse space-y-2">
								<div className="h-4 w-3/4 bg-surface-100 rounded"></div>
								<div className="h-3 w-1/2 bg-surface-50 rounded"></div>
							</div>
							<div className="absolute inset-x-0 bottom-0 p-2 bg-brand-500 text-white text-[9px] font-bold">
								{t.cards.heightJump.loading}
							</div>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.clickNightmare.title}
						description={t.cards.clickNightmare.description}
						icon="i-lucide-target"
						iconColorClass="bg-stone-50 text-stone-600"
						badgeText={t.badges.a11y}
						badgeType="a11y"
					>
						<div className="p-4 bg-surface-900 rounded-lg relative text-white/90">
							<span className="text-[10px] font-bold block mb-1">{t.cards.clickNightmare.notice}</span>
							<p className="text-[8px] opacity-60">{t.cards.clickNightmare.desc}</p>
							<button className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full"></button>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.selfDestructBackground.title}
						description={t.cards.selfDestructBackground.description}
						icon="i-lucide-moon"
						iconColorClass="bg-zinc-800 text-white"
						badgeText={t.badges.contrast}
						badgeType="style"
					>
						<div className="p-4 bg-zinc-950 rounded border border-zinc-800">
							<span className="text-zinc-900 text-xs font-medium">{t.cards.selfDestructBackground.text}</span>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.alignmentDisaster.title}
						description={t.cards.alignmentDisaster.description}
						icon="i-lucide-align-left"
						iconColorClass="bg-orange-100 text-orange-700"
						badgeText={t.badges.visual}
						badgeType="layout"
					>
						<div className="space-y-2 bg-white p-3 rounded border border-surface-100 italic">
							<div className="flex items-center gap-3 ml-0.5">
								<div className="w-1 h-1 bg-surface-400 rounded-full"></div>
								<span className="text-xs text-surface-500">Item A</span>
							</div>
							<div className="flex items-center gap-3 ml-2">
								<div className="w-1 h-1 bg-surface-400 rounded-full"></div>
								<span className="text-xs text-surface-500">Item B</span>
							</div>
							<div className="flex items-center gap-3 ml-[-1px]">
								<div className="w-1 h-1 bg-surface-400 rounded-full"></div>
								<span className="text-xs text-surface-500">Item C</span>
							</div>
						</div>
					</DemoCard>

					<DemoCard
						title={t.cards.intuitionTrap.title}
						description={t.cards.intuitionTrap.description}
						icon="i-lucide-refresh-ccw"
						iconColorClass="bg-cyan-100 text-cyan-700"
						badgeText={t.badges.uxPatch}
						badgeType="ux"
					>
						<div className="flex gap-2 justify-end pt-4 border-t border-surface-100">
							<button className="px-3 py-1.5 text-[10px] text-surface-400 border border-surface-200 rounded">
								{t.cards.intuitionTrap.cancel}
							</button>
							<button className="px-3 py-1.5 text-[10px] bg-red-600 text-white rounded shadow-sm font-bold">
								{t.cards.intuitionTrap.confirm}
							</button>
						</div>
					</DemoCard>
				</div>
			</main>

			<footer className="w-full py-10 text-center border-t border-surface-200 text-surface-400 text-[10px] bg-white/50 backdrop-blur-sm">
				<p className="font-mono tracking-widest uppercase">{t.footer}</p>
			</footer>
		</div>
	)
}
