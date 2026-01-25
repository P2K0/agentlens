export interface CSSProperties {
	[key: string]: string
}

export interface Annotation {
	id: string
	url: string
	selector: string
	comment: string
	originalStyle?: string
	cssProperties?: CSSProperties
	timestamp: number
	resolved: boolean
	snapshot?: string
	status?: 'open' | 'verify' | 'resolved'
}

export interface AnnotationStore {
	[url: string]: Annotation[]
}
