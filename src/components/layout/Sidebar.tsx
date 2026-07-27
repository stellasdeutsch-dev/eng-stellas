import { NavLink } from 'react-router-dom'
import { ChevronRight, Sparkles } from 'lucide-react'
import { useUser } from '@/api/endpoints'
import { accountNav, learnNav, libraryNav, type NavItem } from '@/components/layout/navigation'

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-2 pt-7 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-tertiary">
      {children}
    </p>
  )
}

function SidebarLink({ to, label, icon: Icon }: NavItem) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-[10px] px-3 py-2 text-[15px] transition-colors duration-150 ${
          isActive
            ? 'bg-accent-tint font-semibold text-accent'
            : 'font-medium text-ink-secondary hover:bg-black/[0.04] hover:text-ink'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`size-[18px] shrink-0 ${isActive ? 'text-accent' : 'text-ink-tertiary'}`}
            strokeWidth={2}
          />
          {label}
        </>
      )}
    </NavLink>
  )
}

function ProfileCard() {
  const { data: user } = useUser()
  return (
    <NavLink
      to="/profile"
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl p-2.5 transition-colors duration-150 ${
          isActive ? 'bg-accent-tint' : 'hover:bg-black/[0.04]'
        }`
      }
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-[#8683e6] text-[13px] font-semibold text-white">
        {user ? `${user.firstName[0]}${user.lastName[0]}` : '…'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-ink">
          {user ? `${user.firstName} ${user.lastName}` : 'Загрузка…'}
        </p>
        <p className="text-[12px] text-ink-secondary">
          {user ? `Уровень ${user.level} · Beginner` : ''}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-ink-tertiary" />
    </NavLink>
  )
}

// Боковая навигация — только на широких экранах.
// На мобильных её роль играет MobileNav (нижние вкладки + лист «Ещё»).
export function Sidebar() {
  return (
    <aside className="hidden w-[264px] shrink-0 flex-col border-r border-hairline bg-white/60 px-4 py-6 backdrop-blur-xl lg:flex">
      <div className="flex items-center gap-2.5 px-3">
        <div className="flex size-8 items-center justify-center rounded-[9px] bg-gradient-to-br from-accent to-[#8683e6] shadow-sm">
          <Sparkles className="size-[17px] text-white" strokeWidth={2.2} />
        </div>
        <span className="text-[19px] font-bold tracking-tight">Stellas</span>
      </div>

      <nav className="mt-4 flex flex-1 flex-col">
        <SectionLabel>Обучение</SectionLabel>
        <div className="space-y-0.5">
          {learnNav.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </div>

        <SectionLabel>Библиотека</SectionLabel>
        <div className="space-y-0.5">
          {libraryNav.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </div>

        <div className="mt-auto space-y-0.5 pt-6">
          <SidebarLink {...accountNav[1]} />
          <div className="pt-3">
            <ProfileCard />
          </div>
        </div>
      </nav>
    </aside>
  )
}
