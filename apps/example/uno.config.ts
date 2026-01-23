import { defineConfig, presetUno, presetIcons, presetAttributify, presetTypography } from 'unocss'

export default defineConfig({
  content: {
    filesystem: ['**/*.{js,ts,jsx,tsx}'],
  },
  presets: [
    presetUno(),
    presetIcons({
      scale: 1.2,
      cdn: 'https://esm.sh/',
    }),
    presetAttributify(),
    presetTypography(),
  ],
  theme: {
    colors: {
      brand: {
        50: '#eef2ff',
        100: '#e0e7ff',
        200: '#c7d2fe',
        300: '#a5b4fc',
        400: '#818cf8',
        500: '#6366f1',
        600: '#4f46e5',
        700: '#4338ca',
        800: '#3730a3',
        900: '#312e81',
        950: '#1e1b4b',
      },
      surface: {
        50: '#fafafa',
        100: '#f4f4f5',
        200: '#e4e4e7',
        300: '#d4d4d8',
        400: '#a1a1aa',
        500: '#71717a',
        600: '#52525b',
        700: '#3f3f46',
        800: '#27272a',
        900: '#18181b',
        950: '#09090b',
      },
    },
  },
  shortcuts: {
    'container-wall': 'max-w-7xl mx-auto px-6 lg:px-8',
    'panel-glass': 'bg-white/90 backdrop-blur-xl border border-surface-200 shadow-2xl rounded-2xl',
    'card-base':
      'bg-white border border-brand-100 rounded-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-500 hover:shadow-[0_25px_50px_-12px_rgba(79,70,229,0.15)] shadow-[0_4px_12px_-2px_rgba(0,0,0,0.08)] relative overflow-hidden',

    badge: 'px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border',
    'badge-a11y': 'bg-rose-50 text-rose-600 border-rose-100',
    'badge-layout': 'bg-amber-50 text-amber-600 border-amber-100',
    'badge-style': 'bg-blue-50 text-blue-600 border-blue-100',
    'badge-ux': 'bg-indigo-50 text-indigo-600 border-indigo-100',

    'btn-glow':
      'relative px-6 py-2.5 rounded-lg font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-[0_4px_14px_-4px_rgba(79,70,229,0.4)] active:scale-95',
  },
})
