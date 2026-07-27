import { QueryClient } from '@tanstack/react-query'

// Кэширование запросов на клиенте — при 1000+ одновременных пользователей
// это снимает с бэкенда повторные запросы за одними и теми же данными.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
