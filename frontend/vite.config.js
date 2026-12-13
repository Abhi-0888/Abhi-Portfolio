import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls so ChatBox uses relative URLs in dev (no CORS)
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path,
      },
    },
  },
  build: {
    // Split chunks for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core':   ['three'],
          'r3f':          ['@react-three/fiber', '@react-three/drei'],
          'postprocess':  ['@react-three/postprocessing', 'postprocessing'],
          'react-vendor': ['react', 'react-dom', 'zustand'],
        },
      },
    },
    target: 'esnext',
    minify: 'esbuild',
  },
  // Optimize deps for faster cold starts
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei', 'zustand'],
  },
})
