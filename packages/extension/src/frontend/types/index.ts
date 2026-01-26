import { AnnotationStatus, Language, LogLevel } from '@/shared/constants'

export enum ConnectionStatus {
	Connected = 'connected',
	Disconnected = 'disconnected',
}

export enum EventName {
	MouseDown = 'mousedown',
	Scroll = 'scroll',
	Resize = 'resize',
	Title = 'title',
	Click = 'click',
	Keydown = 'keydown',
}

export interface Annotation {
	id: string
	selector: string
	xpath?: string
	comment: string
	rect: {
		x: number
		y: number
		width: number
		height: number
	}
	cssProperties?: Record<string, string>
	snapshot?: string
	timestamp: number
	resolved: boolean
	status?: AnnotationStatus
	originalComment?: string
	tags?: string[]
}

export interface SettingsConfig {
	serverPort: number
	language: Language
	logLevel: LogLevel
	autoReconnect: boolean
}

export interface SyncPayload {
	url: string
	annotations: Annotation[]
}

export interface StoredData {
	[url: string]: Annotation[]
}

export interface ServerStatus {
	online: boolean
	port: number
}

export interface SnapshotRequest {
	url: string
	annotationId: string
	selector: string
}

export interface VerifyFixRequest {
	url: string
	annotationId: string
}
