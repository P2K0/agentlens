export enum ExtensionEvents {
    TOGGLE_TOOLBAR = 'TOGGLE_TOOLBAR',
    GET_TAB_URL = 'GET_TAB_URL',
}


export const DEFAULT_SETTINGS: { serverPort: number; language: 'en' | 'zh' } = {
    serverPort: 3002,
    language: 'zh',
}

export const STORAGE_KEY_SETTINGS = 'agentlens_settings'
