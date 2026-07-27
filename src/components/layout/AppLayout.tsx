import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { MobileTabBar, MobileTopBar } from '@/components/layout/MobileNav'

export function AppLayout() {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()

  // При переходе на новый раздел прокручиваем контент в начало
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        {/* Нижний отступ на мобильных — чтобы контент не уходил под таб-бар */}
        <main ref={mainRef} className="flex-1 overflow-y-auto overflow-x-hidden pb-20 lg:pb-0">
          <Outlet />
        </main>
      </div>
      <MobileTabBar />
    </div>
  )
}
