import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import { resolve } from 'path'

export default defineConfig(() => {
  const target = process.env.TARGET || 'settings'

  const commonConfig = {
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      },
    },
    plugins: [react(), UnoCSS()],
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
  }

  let rollupOptions = {}

  if (target === 'content') {
    rollupOptions = {
      input: {
        content: resolve(__dirname, 'src/frontend/views/app/main.tsx'),
      },
      output: {
        entryFileNames: 'content.js',
        format: 'iife',
        name: 'AgentLensContent',
        extend: true,
        inlineDynamicImports: true,
      },
    }
  } else if (target === 'background') {
    rollupOptions = {
      input: {
        background: resolve(__dirname, 'src/backend/index.ts'),
      },
      output: {
        entryFileNames: 'background.js',
        format: 'iife',
        name: 'AgentLensBackground',
        extend: true,
        inlineDynamicImports: true,
      },
    }
  } else {
    rollupOptions = {
      input: {
        settings: resolve(__dirname, 'src/frontend/views/settings/index.html'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    }
  }

  return {
    ...commonConfig,
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: rollupOptions as import('vite').Rollup.RollupOptions,
    },
  }
})
