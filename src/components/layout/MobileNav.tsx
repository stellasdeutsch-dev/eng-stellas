import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronRight, Ellipsis, Flame, Sparkles, X } from 'lucide-react'
import { useUser } from '@/api/endpoints'
import { useStreak } from '@/hooks/useStreak'
import {
  accountNav,
  learnNav,
  libraryNav,
  moreRoutes,
  type NavItem,
} from '@/components/layout/navigation'

// Верхняя панель на мобильных: живёт над скролл-контейнером, поэтому всегда видна.
export function MobileTopBar() {
  const { data: user } = useUser()
  const streak = useStreak()
  return (
    <header className="z-30 flex shrink-0 items-center justify-between border-b border-hairline bg-white/80 px-5 py-3 backdrop-blur-xl lg:hidden">
      <div className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-[#8683e6]">
          <Sparkles className="size-4 text-white" strokeWidth={2.2} />
        </div>
        <span className="text-[17px] font-bold tracking-tight">Stellas</span>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${
            streak.atRisk ? 'bg-[#fff3e0] text-orange' : 'bg-surface'
          }`}
          title={streak.atRisk ? 'Серия сгорит в полночь' : 'Дней подряд'}
        >
          <Flame
            className={streak.current > 0 ? 'size-3.5 text-orange' : 'size-3.5 text-ink-tertiary'}
            fill={streak.current > 0 ? 'currentColor' : 'none'}
            strokeWidth={streak.current > 0 ? 0 : 2}
          />
          {streak.current}
        </span>
        <NavLink
          to="/profile"
          aria-label="Личный кабинет"
          className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-[#8683e6] text-[12px] font-semibold text-white"
        >
          {user ? `${user.firstName[0]}${user.lastName[0]}` : '…'}
        </NavLink>
      </div>
    </header>
  )
}

function TabLink({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-medium transition-colors ${
          isActive ? 'text-accent' : 'text-ink-tertiary'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="size-6" strokeWidth={isActive ? 2.4 : 1.9} />
          {item.shortLabel ?? item.label}
        </>
      )}
    </NavLink>
  )
}

function SheetLink({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3.5 px-5 py-3.5 transition-colors ${
          isActive ? 'bg-accent-tint' : 'active:bg-black/[0.04]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] ${
              isActive ? 'bg-accent text-white' : 'bg-surface text-ink-secondary'
            }`}
          >
            <Icon className="size-[18px]" strokeWidth={2} />
          </span>
          <span
            className={`flex-1 text-[16px] ${isActive ? 'font-semibold text-accent' : 'font-medium text-ink'}`}
          >
            {item.label}
          </span>
          <ChevronRight className="size-4 text-ink-tertiary" />
        </>
      )}
    </NavLink>
  )
}

function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Закрываем лист по Escape — на планшетах с клавиатурой это ожидаемое поведение
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Закрыть меню"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-black/25 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-0 bottom-0 max-h-[85vh] animate-slide-up overflow-y-auto rounded-t-[22px] bg-card pb-[env(safe-area-inset-bottom)] shadow-pop">
        <div className="flex items-center justify-between px-5 pb-3 pt-4">
          <h2 className="text-[20px] font-bold tracking-tight">Ещё</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex size-8 items-center justify-center rounded-full bg-surface text-ink-secondary"
          >
            <X className="size-4" strokeWidth={2.4} />
          </button>
        </div>

        <p className="px-5 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-tertiary">
          Библиотека
        </p>
        <div className="divide-y divide-hairline border-y border-hairline">
          {libraryNav.map((item) => (
            <SheetLink key={item.to} item={item} onNavigate={onClose} />
          ))}
        </div>

        <p className="px-5 pb-1.5 pt-6 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-tertiary">
          Аккаунт
        </p>
        <div className="divide-y divide-hairline border-y border-hairline">
          {accountNav.map((item) => (
            <SheetLink key={item.to} item={item} onNavigate={onClose} />
          ))}
        </div>
        <div className="h-8" />
      </div>
    </div>
  )
}

// Нижние вкладки — основная навигация на мобильных (паттерн iOS Tab Bar).
export function MobileTabBar() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const { pathname } = useLocation()
  const moreActive = moreRoutes.includes(pathname)

  // Закрываем лист при переходе на другой маршрут
  useEffect(() => {
    setSheetOpen(false)
  }, [pathname])

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-hairline bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {learnNav.map((item) => (
          <TabLink key={item.to} item={item} />
        ))}
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-expanded={sheetOpen}
          className={`flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-medium transition-colors ${
            moreActive || sheetOpen ? 'text-accent' : 'text-ink-tertiary'
          }`}
        >
          <Ellipsis className="size-6" strokeWidth={moreActive || sheetOpen ? 2.4 : 1.9} />
          Ещё
        </button>
      </nav>

      <MoreSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  )
}
