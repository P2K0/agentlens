export enum ExtensionEvents {
	TOGGLE_TOOLBAR = 'TOGGLE_TOOLBAR',
	GET_TAB_URL = 'GET_TAB_URL',
	OPEN_OPTIONS_PAGE = 'OPEN_OPTIONS_PAGE',
	EXPORT_MARKDOWN = 'EXPORT_MARKDOWN',
}

export enum SidecarEvents {
	UPDATE = 'sidecar:update',
	REQUEST_SNAPSHOT = 'sidecar:request_snapshot',
	VERIFY_FIX = 'sidecar:verify_fix',
}

export enum ContentType {
	PNG = 'image/png',
	JSON = 'application/json',
}

export enum Network {
	LOCALHOST = '127.0.0.1',
	HTTP_PROTOCOL = 'http',
}

export enum Language {
	EN = 'en',
	ZH = 'zh',
}

export enum AnnotationStatus {
	OPEN = 'open',
	VERIFY = 'verify',
	RESOLVED = 'resolved',
}

export enum VerificationResult {
	SUCCESS = 'success',
	FAILED = 'failed',
	UNKNOWN = 'unknown',
}

export enum LogLevel {
	ALL = 'all',
	DEBUG = 'debug',
	INFO = 'info',
	WARN = 'warn',
	ERROR = 'error',
	NONE = 'none',
	MCP = 'mcp',
}

export const PROJECT_ID = 'agentlens'
export const API_BASE_PATH = `/${PROJECT_ID}/api/v1`
export const AUDIT_LOG_PREFIX = `${PROJECT_ID}/audit`

export const ApiEndpoints = {
	HEALTH: `${API_BASE_PATH}/health`,
	SYNC: `${API_BASE_PATH}/sync`,
	ANNOTATIONS: `${API_BASE_PATH}/annotations`,
	EVENTS: `${API_BASE_PATH}/events`,
	VERIFY_RESULT: `${API_BASE_PATH}/verify-result`,
} as const

export enum StorageKeys {
	SETTINGS = 'agentlens_settings',
	ANNOTATIONS = 'agentlens_annotations',
}

export const DEFAULT_SETTINGS: {
	serverPort: number
	language: Language
	logLevel: LogLevel
	autoReconnect: boolean
} = {
	serverPort: 6100,
	language: Language.ZH,
	logLevel: LogLevel.ALL,
	autoReconnect: true,
}

export const STORAGE_KEY_SETTINGS = StorageKeys.SETTINGS

export const FLOATING_CONTROLLER_CONFIG = {
	BUTTON_SIZE: 48,
	GAP: 8,
	PADDING: 20,
}

export const DOM_ELEMENT_IDS = {
	EXTENSION_HOST: 'agentlens-extension-host',
}

export const Z_INDEX = {
	MAX: 2147483647,
	HIGH: 2147483600,
	OVERLAY: 2147483500,
}

export const UI_CLASSES = {
	CONTROL_PANEL: 'ag-control-panel',
	ANNOTATION_BUBBLE: 'ag-annotation-bubble',
	TRIGGER_BUTTON: 'ag-trigger-button',
	ANNOTATION_LIST_PANEL: 'ag-annotation-list-panel',
	HIGHLIGHT_OVERLAY: 'ag-highlight-overlay',
	INFO_PANEL: 'ag-info-panel',
}

export const UI_IDS = {
	ANNOTATION_LIST_PANEL: 'ag-annotation-list-panel',
}

export const EXPORT_TEMPLATES = {
	HEADER: `# AgentLens Annotations

> Source Page: {url}
> Exported at: {date}

### Quick Instructions for AI Agent
To start fixing the issues described below, you can use the following command:
\`fix_page_issues(url="{url}")\`

---

`,
	ITEM: `## {index}. Element

- **Selector**: \`{selector}\`
- **Comment**: {comment}

---

`,
}

export const LOG_COLORS = {
	[LogLevel.DEBUG]: '#666',
	[LogLevel.INFO]: '#007AFF',
	[LogLevel.MCP]: '#A855F7',
	[LogLevel.WARN]: '#FF9500',
	[LogLevel.ERROR]: '#FF3B30',
	[LogLevel.ALL]: '#4CD964',
	[LogLevel.NONE]: '#000',
}
