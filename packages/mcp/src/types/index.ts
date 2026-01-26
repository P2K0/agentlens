import { AnnotationStatus, VerificationResult } from '@/constants/index.js'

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
	status?: AnnotationStatus
	tags?: string[]
}

export interface AnnotationStore {
	[url: string]: Annotation[]
}

export interface SseConnection {
	url: string
	write: (data: string) => Promise<void>
}

export interface IVerificationResult {
	status: VerificationResult
	details?: unknown
}

export interface AnalyzeAnnotationsParams {
	url: string
}

export interface FixPageIssuesParams {
	url: string
	autoMode?: boolean
}

export interface VerifyFixParams {
	url: string
	annotationId: string
}

export interface ResolveAnnotationsParams {
	url: string
	annotationIds?: string[]
	resolveAll?: boolean
	resolution?: string
}

export interface ClearAnnotationsParams {
	url: string
}

export interface DiagnosePageParams {
	url: string
}

export interface GenerateFixPlanParams {
	url: string
}

export interface BroadcastLogParams {
	action: string
	message: string
}

export interface GetAnnotationsParams {
	scope: 'page' | 'project'
	url?: string
	status: 'all' | 'open' | 'resolved'
	format: 'json' | 'markdown'
}

export interface GetAnnotationSnapshotParams {
	url: string
	annotationId: string
}

export interface AnalyzedAnnotation {
	id: string
	category: string
	priority: string
	summary: string
	originalComment: string
}
