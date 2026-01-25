export enum SidecarEvents {
	Update = 'sidecar:update',
	RequestSnapshot = 'sidecar:request_snapshot',
	VerifyFix = 'sidecar:verify_fix',
	Audit = 'sidecar:audit',
}

export const API_BASE_PATH = '/agentlens/api/v1'
export const AUDIT_LOG_PREFIX = '[AgentLens Audit]'
