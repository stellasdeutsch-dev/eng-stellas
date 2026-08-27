import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

// GitHub Pages отдаёт 404.html для любого неизвестного пути. Кладём туда копию
// index.html, чтобы прямой заход на /review открывал приложение, а не страницу
// ошибки: скрипт загрузится, роутер увидит адрес и покажет нужный экран.
function spaFallback(): Plugin {
  return {
    name: 'spa-fallback-404',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist')
      const index = path.join(dist, 'index.html')
      if (fs.existsSync(index)) {
        fs.copyFileSync(index, path.join(dist, '404.html'))
      }
    },
  }
}

export default defineConfig({
  // Приложение живёт в подпапке репозитория на GitHub Pages
  base: process.env.VITE_BASE ?? '/eng-stellas/',
  plugins: [react(), tailwindcss(), spaFallback()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Порт можно задать через PORT — иначе занятый 5173 блокирует запуск
    port: Number(process.env.PORT) || 5173,
    // Прокси на будущий бэкенд: фронт ходит на /api, в dev запросы
    // уходят на локальный сервер, в проде — на тот же домен через reverse-proxy.
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Разбиваем вендорные чанки — браузер кэширует их отдельно от кода приложения
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
        },
      },
    },
  },
})
