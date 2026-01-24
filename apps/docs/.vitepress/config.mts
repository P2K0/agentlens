import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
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
        // https://vitepress.dev/reference/default-theme-config
        logo: { light: '/logo-light.svg', dark: '/logo-dark.svg' },
        nav: [
            { text: '首页', link: '/' },
            { text: '指南', link: '/guide/getting-started' }
        ],

        sidebar: [
            {
                text: '指南',
                collapsed: false,
                items: [
                    { text: '快速开始', link: '/guide/getting-started' }
                ]
            }
        ],

        socialLinks: [
            { icon: 'github', link: 'https://github.com/p2k0/agentlens' }
        ],

        footer: {
            message: 'Released under the Apache-2.0 License.',
            copyright: 'Copyright © 2024-present AgentLens Contributors'
        }
    }
})
