export enum SidecarEvents {
	Update = 'sidecar:update',
	RequestSnapshot = 'sidecar:request_snapshot',
	VerifyFix = 'sidecar:verify_fix',
	Audit = 'sidecar:audit',
}

export enum AnnotationStatus {
	OPEN = 'open',
	VERIFY = 'verify',
	RESOLVED = 'resolved',
}

export enum LogLevel {
	DEBUG = 'debug',
	INFO = 'info',
	MCP = 'mcp',
	WARN = 'warn',
	ERROR = 'error',
	NONE = 'none',
}

export enum VerificationResult {
	SUCCESS = 'success',
	FAILED = 'failed',
}

export enum AuditActions {
	READ_ANNOTATIONS = 'READ_ANNOTATIONS',
	REQUEST_SNAPSHOT = 'REQUEST_SNAPSHOT',
	VERIFY_START = 'VERIFY_START',
	VERIFY_PASS = 'VERIFY_PASS',
	VERIFY_FAIL = 'VERIFY_FAIL',
	VERIFY_REJECTED = 'VERIFY_REJECTED',
	VERIFY_ERROR = 'VERIFY_ERROR',
	RESOLVE = 'RESOLVE',
	CLEAR_ALL = 'CLEAR_ALL',
	CODE_MODIFIED = 'CODE_MODIFIED',
	ANALYSIS_DONE = 'ANALYSIS_DONE',
}

export enum AnnotationCategory {
	BUG = 'bug',
	UI = 'ui',
	UX = 'ux',
	FEATURE = 'feature',
	OTHER = 'other',
}

export enum AnnotationPriority {
	HIGH = 'high',
	MEDIUM = 'medium',
	LOW = 'low',
}

export const API_BASE_PATH = '/agentlens/api/v1'
export const AUDIT_LOG_PREFIX = '[AgentLens Audit]'

export const AGENTLENS_DIR_NAME = '.agentlens'
export const SERVER_INFO_FILENAME = 'server_info.json'
export const ANNOTATIONS_FILENAME = 'annotations.json'

export const DEFAULT_SIDECAR_PORT = 6100
export const DEFAULT_VERIFICATION_TIMEOUT = 300000
export const SSE_KEEPALIVE_INTERVAL = 15000
export const SNAPSHOT_TIMEOUT_MS = 10000

export const API_ENDPOINTS = {
	HEALTH: '/health',
	EVENTS: '/events',
	ANNOTATIONS: '/annotations',
	SYNC: '/sync',
	REQUEST_VERIFY: '/request-verify',
	VERIFY_RESULT: '/verify-result',
}

export enum HttpStatus {
	OK = 200,
	ACCEPTED = 202,
	BAD_REQUEST = 400,
	NOT_FOUND = 404,
	INTERNAL_SERVER_ERROR = 500,
}

export enum HttpHeader {
	CONTENT_TYPE = 'Content-Type',
	AUTHORIZATION = 'Authorization',
	CACHE_CONTROL = 'Cache-Control',
	CONNECTION = 'Connection',
	CONTENT_LENGTH = 'Content-Length',
}

export enum MimeType {
	JSON = 'application/json',
	EVENT_STREAM = 'text/event-stream',
	PLAIN = 'text/plain',
}
