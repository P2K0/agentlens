import pkg from '../package.json'

export const manifest = {
	versionName: pkg.version,
	versionCode: 1,
	manifest_version: 3,
	name: 'AgentLens',
	version: pkg.version,
	description: 'AI-assisted web development visual feedback toolkit',
	icons: {
		'16': 'icons/icon16.png',
		'48': 'icons/icon48.png',
		'128': 'icons/icon128.png',
	},
	permissions: ['storage', 'activeTab'],
	host_permissions: ['http://localhost/*', 'http://127.0.0.1/*'],
	content_scripts: [
		{
			matches: ['<all_urls>'],
			js: ['src/frontend/views/app/main.tsx'],
			run_at: 'document_idle',
		},
	],
	action: {
		default_title: 'AgentLens',
		default_icon: {
			'16': 'icons/icon16.png',
			'48': 'icons/icon48.png',
		},
	},
	options_page: 'src/frontend/views/settings/setting.html',
	background: {
		service_worker: 'src/backend/index.ts',
		type: 'module',
	},
	web_accessible_resources: [
		{
			resources: ['logo.svg', 'icons/*.png'],
			matches: ['<all_urls>'],
		},
	],
	commands: {
		'reload-extension': {
			suggested_key: {
				default: 'Ctrl+Shift+R',
				mac: 'Command+Shift+R',
			},
			description: 'Reload AgentLens Extension (Dev Mode Only)',
		},
	},
	content_security_policy: {
		extension_pages: "script-src 'self' http://localhost:*; object-src 'self'",
	},
}
