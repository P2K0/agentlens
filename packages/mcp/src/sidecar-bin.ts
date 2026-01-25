#!/usr/bin/env node

import { startSidecar } from './services/sidecar.js'
import { logger } from './utils/logger.js'

logger.info('[Sidecar] Starting AgentLens Sidecar service...')
startSidecar().catch((err: unknown) => {
	logger.error('Failed to start sidecar:', err)
})
