import { create } from 'zustand'

// Лёгкий клиентский стор для UI-состояния (не для серверных данных —
// они живут в React Query). Сюда же позже добавятся настройки, тема и т.п.
interface UiState {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}))
