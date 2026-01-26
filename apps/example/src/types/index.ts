export enum Language {
	ZH = 'zh',
	EN = 'en',
}

export interface LocaleContent {
	header: {
		badge: string
		title: string
		subtitle: string
		description: {
			prefix: string
			highlight: string
			suffix: string
		}
		actions: {
			scan: string
			fix: string
		}
	}
	badges: {
		a11y: string
		assets: string
		style: string
		layout: string
		interaction: string
		zIndex: string
		responsive: string
		event: string
		semantics: string
		rendering: string
		contrast: string
		visual: string
		uxPatch: string
		lhr: string
	}
	cards: Record<string, any>
	footer: string
}
