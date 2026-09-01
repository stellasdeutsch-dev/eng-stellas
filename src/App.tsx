import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { PageSpinner } from '@/components/ui/PageSpinner'
import { useTheme } from '@/hooks/useTheme'
import { useReviewStore } from '@/store/useReviewStore'

// Каждая страница — отдельный чанк: первый экран грузится быстро,
// остальные подтягиваются по мере навигации.
const PlanPage = lazy(() => import('@/pages/PlanPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const ReviewPage = lazy(() => import('@/pages/ReviewPage'))
const GrammarPage = lazy(() => import('@/pages/GrammarPage'))
const VocabularyPage = lazy(() => import('@/pages/VocabularyPage'))
const ResourcesPage = lazy(() => import('@/pages/ResourcesPage'))
const GamesPage = lazy(() => import('@/pages/GamesPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))

export default function App() {
  const syncStreak = useReviewStore((s) => s.syncStreak)
  useTheme()

  // При запуске проверяем, не пропущен ли день: заморозка спасает серию
  useEffect(() => {
    syncStreak()
  }, [syncStreak])

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          path="/"
          element={
            <Suspense fallback={<PageSpinner />}>
              <PlanPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Suspense fallback={<PageSpinner />}>
              <DashboardPage />
            </Suspense>
          }
        />
        <Route
          path="/review"
          element={
            <Suspense fallback={<PageSpinner />}>
              <ReviewPage />
            </Suspense>
          }
        />
        <Route
          path="/grammar"
          element={
            <Suspense fallback={<PageSpinner />}>
              <GrammarPage />
            </Suspense>
          }
        />
        <Route
          path="/vocabulary"
          element={
            <Suspense fallback={<PageSpinner />}>
              <VocabularyPage />
            </Suspense>
          }
        />
        <Route
          path="/resources"
          element={
            <Suspense fallback={<PageSpinner />}>
              <ResourcesPage />
            </Suspense>
          }
        />
        <Route
          path="/games"
          element={
            <Suspense fallback={<PageSpinner />}>
              <GamesPage />
            </Suspense>
          }
        />
        <Route
          path="/profile"
          element={
            <Suspense fallback={<PageSpinner />}>
              <ProfilePage />
            </Suspense>
          }
        />
        <Route
          path="/settings"
          element={
            <Suspense fallback={<PageSpinner />}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
