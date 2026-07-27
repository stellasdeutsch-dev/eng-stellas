// Фетчеры данных для React Query.
// Сейчас возвращают мок-данные; при подключении бэкенда меняем тело функций
// на apiFetch('/plan') и т.д. — компоненты страниц трогать не придётся.

import { useQuery } from '@tanstack/react-query'
import {
  mockCourses,
  mockExperience,
  mockModule,
  mockStudyTime,
  mockUser,
  mockWeeklyReport,
} from '@/data/mock'
import { vocabulary } from '@/data/vocabulary'

function mockDelay<T>(data: T, ms = 150): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms))
}

export function useCurrentModule() {
  return useQuery({
    queryKey: ['plan', 'current-module'],
    queryFn: () => mockDelay(mockModule),
  })
}

export function useCourses() {
  return useQuery({
    queryKey: ['courses'],
    queryFn: () => mockDelay(mockCourses),
  })
}

export function useWeeklyReport() {
  return useQuery({
    queryKey: ['stats', 'weekly'],
    queryFn: () => mockDelay(mockWeeklyReport),
  })
}

export function useStudyTime() {
  return useQuery({
    queryKey: ['stats', 'study-time'],
    queryFn: () => mockDelay(mockStudyTime),
  })
}

export function useExperience() {
  return useQuery({
    queryKey: ['stats', 'experience'],
    queryFn: () => mockDelay(mockExperience),
  })
}

/**
 * Словарь для повторения. Прогресс по каждому слову живёт локально
 * в useReviewStore — с бэкендом сюда добавится синхронизация карточек.
 */
export function useVocabulary() {
  return useQuery({
    queryKey: ['vocabulary'],
    queryFn: () => mockDelay(vocabulary),
    staleTime: Infinity,
  })
}

export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => mockDelay(mockUser),
  })
}
