import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
	srcDir: 'src',
	rewrites: {
		'locales/zh/:path(.*)': 'zh/:path',
		'locales/en/:path(.*)': 'en/:path'
	},
	title: "AgentLens",
	description: "AI Assisted Web Development Feedback Tool",
	head: [
		['link', { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }],
		['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/icon-16.png' }],
		['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icon-32.png' }],
		['link', { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/icon-48.png' }]
	],
	appearance: 'dark',

	themeConfig: {
		logo: { light: '/logo-light.svg', dark: '/logo-dark.svg' },
		socialLinks: [
			{ icon: 'github', link: 'https://github.com/p2k0/agentlens' }
		],
	},

	locales: {

		zh: {
			label: '简体中文',
			lang: 'zh',
			link: '/zh/',
			themeConfig: {
				nav: [
					{ text: '首页', link: '/zh/' },
					{ text: '指南', link: '/zh/guide/getting-started' }
				],
				sidebar: [
					{
						text: '指南',
						collapsed: false,
						items: [
							{ text: '快速开始', link: '/zh/guide/getting-started' }
						]
					}
				],
				footer: {
					message: '基于 Apache-2.0 许可发布',
					copyright: '版权所有 © 2024-present AgentLens 贡献者'
				},
				docFooter: {
					prev: '上一页',
					next: '下一页'
				},
				outline: {
					label: '页面导航'
				},
				lastUpdated: {
					text: '最后更新于'
				},
				returnToTopLabel: '回到顶部',
				sidebarMenuLabel: '菜单',
				darkModeSwitchLabel: '主题',
				lightModeSwitchTitle: '切换到浅色模式',
				darkModeSwitchTitle: '切换到深色模式'
			}
		},
		en: {
			label: 'English',
			lang: 'en',
			link: '/en/',
			themeConfig: {
				nav: [
					{ text: 'Home', link: '/en/' },
					{ text: 'Guide', link: '/en/guide/getting-started' }
				],
				sidebar: [
					{
						text: 'Guide',
						collapsed: false,
						items: [
							{ text: 'Getting Started', link: '/en/guide/getting-started' }
						]
					}
				],
				footer: {
					message: 'Released under the Apache-2.0 License.',
					copyright: 'Copyright © 2024-present AgentLens Contributors'
				}
			}
		}
	}
})
