/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // PGlite embarque ses fichiers WASM : Vite ne doit pas le pré-empaqueter.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  // Le worker de la base importe des modules : format ES obligatoire.
  worker: { format: 'es' },
  test: {
    include: ['src/**/*.test.ts', 'db/tests/**/*.test.ts'],
    environment: 'node',
    testTimeout: 30000,
    hookTimeout: 60000,
  },
})
