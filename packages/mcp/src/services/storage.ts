import { homedir } from 'node:os'
import { join } from 'node:path'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { type Annotation, type AnnotationStore } from '@/types/index.js'
import { logger } from '@/utils/logger.js'
import { AGENTLENS_DIR_NAME, ANNOTATIONS_FILENAME } from '@/constants/index.js'

const AGENTLENS_DIR = join(homedir(), AGENTLENS_DIR_NAME)
export const ANNOTATIONS_FILE = join(AGENTLENS_DIR, ANNOTATIONS_FILENAME)

async function ensureDir(): Promise<void> {
	if (!existsSync(AGENTLENS_DIR)) {
		await mkdir(AGENTLENS_DIR, { recursive: true })
	}
}

export async function readAnnotations(): Promise<AnnotationStore> {
	await ensureDir()

	if (!existsSync(ANNOTATIONS_FILE)) {
		return {}
	}

	try {
		const content = await readFile(ANNOTATIONS_FILE, 'utf-8')
		return JSON.parse(content) as AnnotationStore
	} catch (e) {
		logger.error('Failed to read annotations file:', e)
		return {}
	}
}

export async function writeAnnotations(store: AnnotationStore): Promise<void> {
	await ensureDir()
	await writeFile(ANNOTATIONS_FILE, JSON.stringify(store, null, 2), 'utf-8')
}

export async function getPageAnnotations(url: string): Promise<Annotation[]> {
	const store = await readAnnotations()
	return store[url] || []
}

export async function getUnresolvedAnnotations(url: string): Promise<Annotation[]> {
	const annotations = await getPageAnnotations(url)
	return annotations.filter((a) => !a.resolved)
}

export async function savePageAnnotations(url: string, annotations: Annotation[]): Promise<void> {
	const store = await readAnnotations()
	store[url] = annotations
	await writeAnnotations(store)
}

export async function clearPageAnnotations(url: string): Promise<void> {
	const store = await readAnnotations()
	delete store[url]
	await writeAnnotations(store)
}

export async function getAllStoredUrls(): Promise<string[]> {
	const store = await readAnnotations()
	return Object.keys(store)
}
