/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Bundle chính gồm cả toàn bộ nội dung Markdown (~150 KB) nên lớn hơn mức cảnh báo mặc định.
    // Trình soạn thảo (CodeMirror) đã tách riêng và chỉ tải khi bấm sửa.
    chunkSizeWarningLimit: 800,
  },
  test: {
    environment: 'jsdom',
  },
})
