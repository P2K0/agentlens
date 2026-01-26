import {
	defineConfig,
	presetIcons,
	presetTypography,
	presetUno,
	transformerDirectives,
	transformerVariantGroup,
} from 'unocss'

export default defineConfig({
	transformers: [transformerDirectives(), transformerVariantGroup()],
	presets: [
		presetUno(),
		presetIcons({
			scale: 1.2,
			extraProperties: {
				display: 'inline-block',
				'vertical-align': 'middle',
			},
		}),
		presetTypography(),
	],
	safelist: [
		'i-lucide-settings',
		'i-lucide-list',
		'i-lucide-mouse-pointer-2',
		'i-lucide-file-down',
		'i-lucide-trash-2',
		'i-lucide-x',
		'i-lucide-chevron-down',
		'i-lucide-focus',
		'i-lucide-wand-2',
	],
	theme: {
		colors: {
			'cmd-primary': '#10b981',
			'cmd-bg': '#0a0a0c',
			'cmd-panel': '#121215',
			'cmd-border': '#1f1f23',
			'cmd-text-dim': '#6b7280',
			'cmd-text-normal': '#d1d5db',
			'cmd-text-bright': '#ffffff',
			'cmd-accent': '#3b82f6',

			primary: '#0066FF',
			'primary-hover': '#0052CC',
			'surface-light': '#ffffff',
			'surface-dark': '#1c1c1e',
			'bg-light': '#ffffff',
			'bg-dark': '#000000',
			'border-light': '#e5e5e5',
			'border-dark': '#2c2c2e',
		},
		boxShadow: {
			glow: '0 0 15px -3px rgba(0, 102, 255, 0.4)',
		},
		fontFamily: {
			mono: 'JetBrains Mono, Fira Code, monospace',
			sans: '"PingFang SC", "Inter", "Noto Sans SC", system-ui, sans-serif',
		},
	},
	shortcuts: {
		'cmd-container':
			'min-h-screen bg-cmd-bg text-cmd-text-normal font-mono p-8 selection:bg-cmd-primary/30 relative overflow-hidden',

		'panel-base':
			'bg-cmd-panel border border-cmd-border rounded-none relative overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]',

		'panel-header': 'px-4 py-2 border-b border-cmd-border flex items-center justify-between bg-white/2',

		'input-cmd':
			'w-full bg-black/40 border border-cmd-border px-4 py-3 text-cmd-primary focus:border-cmd-primary/50 focus:ring-1 focus:ring-cmd-primary/20 outline-none transition-all placeholder:text-cmd-text-dim/30',

		'btn-cmd':
			'px-6 py-2 border border-cmd-primary/40 text-cmd-primary hover:bg-cmd-primary/10 hover:border-cmd-primary active:bg-cmd-primary/20 transition-all uppercase tracking-widest text-[11px] font-bold flex items-center gap-2 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed',

		'btn-cmd-danger':
			'px-6 py-2 border border-red-500/40 text-red-500 hover:bg-red-500/10 hover:border-red-500 transition-all uppercase tracking-widest text-[11px] font-bold cursor-pointer',

		'status-ring': 'relative flex h-3 w-3',
		'status-ring-active': 'animate-ping absolute inline-flex h-full w-full rounded-full bg-cmd-primary opacity-75',

		'status-ring-dot': 'relative inline-flex rounded-full h-3 w-3 bg-cmd-primary',

		'label-cmd': 'text-[10px] text-cmd-text-dim uppercase tracking-[0.3em] font-bold block mb-2',

		'tag-cmd':
			'px-2 py-0.5 border border-cmd-border text-[9px] text-cmd-text-dim uppercase tracking-tighter bg-white/2',
	},
	rules: [
		[
			'cmd-grid-pattern',
			{
				'background-image':
					'linear-gradient(to right, #1f1f23 1px, transparent 1px), linear-gradient(to bottom, #1f1f23 1px, transparent 1px)',
				'background-size': '40px 40px',
			},
		],
		[
			'animate-scan',
			{
				animation: 'scan 4s linear infinite',
			},
		],
		[
			'animate-glitch',
			{
				animation: 'glitch 0.3s cubic-bezier(.25,.46,.45,.94) both infinite',
			},
		],
	],
	preflights: [
		{
			getCSS: () => `
        body {
          background-color: #0a0a0c;
          margin: 0;
          padding: 0;
          color: #d1d5db;
        }
        @keyframes scan {
          0% { top: -10% }
          100% { top: 110% }
        }
        @keyframes glitch {
          0% { transform: translate(0) }
          20% { transform: translate(-2px, 2px) }
          40% { transform: translate(-2px, -2px) }
          60% { transform: translate(2px, 2px) }
          80% { transform: translate(2px, -2px) }
          100% { transform: translate(0) }
        }
        .scanline {
          position: absolute;
          left: 0;
          right: 0;
          height: 1px;
          background: rgba(16, 185, 129, 0.1);
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
          pointer-events: none;
          z-index: 100;
        }
      `,
		},
	],
})
