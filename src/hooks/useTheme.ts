import { useEffect } from 'react'
import { useReviewStore } from '@/store/useReviewStore'

/**
 * Проставляет data-theme на <html>. При «системной» атрибут снимается,
 * и тему выбирает media-запрос prefers-color-scheme.
 */
export function useTheme() {
  const theme = useReviewStore((s) => s.settings.theme)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', theme)
    // Цвет строки состояния в мобильных браузерах
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      const dark =
        theme === 'dark' ||
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      meta.setAttribute('content', dark ? '#070c16' : '#f2f4f8')
    }
  }, [theme])
}
