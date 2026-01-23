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
}

export interface SettingsConfig {
    serverPort: number
    language: 'en' | 'zh'
}

export interface SyncPayload {
    url: string
    annotations: Annotation[]
}

export interface StoredData {
    [url: string]: Annotation[]
}
