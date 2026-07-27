import {
  BookOpen,
  Compass,
  Gamepad2,
  Layers,
  LayoutDashboard,
  Library,
  Route,
  Settings,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  /** Короткая подпись для узкой нижней панели на мобильных */
  shortLabel?: string
  icon: LucideIcon
}

// Основные разделы — они же вкладки нижней панели на мобильных.
export const learnNav: NavItem[] = [
  { to: '/', label: 'План', icon: Route },
  { to: '/dashboard', label: 'Дашборд', icon: LayoutDashboard },
  { to: '/review', label: 'Повторение слов', shortLabel: 'Повторение', icon: Layers },
]

export const libraryNav: NavItem[] = [
  { to: '/grammar', label: 'Грамматика', icon: BookOpen },
  { to: '/vocabulary', label: 'Лексика', icon: Library },
  { to: '/resources', label: 'Ресурсы', icon: Compass },
  { to: '/games', label: 'Игры', icon: Gamepad2 },
]

export const accountNav: NavItem[] = [
  { to: '/profile', label: 'Личный кабинет', icon: UserRound },
  { to: '/settings', label: 'Настройки', icon: Settings },
]

// Маршруты, спрятанные под вкладкой «Ещё» на мобильных
export const moreRoutes = [...libraryNav, ...accountNav].map((i) => i.to)
