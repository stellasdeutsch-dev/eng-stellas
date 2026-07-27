import type {
  Course,
  ExperiencePoint,
  Module,
  StudyTime,
  UserProfile,
  WeeklyReport,
} from '@/types'

export const mockUser: UserProfile = {
  id: 'u1',
  firstName: 'Иван',
  lastName: 'Иванов',
  email: 'ivan@gmail.com',
  registeredAt: '2021-11-01',
  level: 'A1',
  streakDays: 8,
  totalXp: 48503,
}

export const mockModule: Module = {
  id: 'm2',
  order: 2,
  title: 'Поговорим о еде',
  progress: 43,
  units: [
    {
      id: 'unit-1',
      title: 'Unit 1',
      lessons: [
        {
          id: 'l1',
          title: 'Greetings and introductions',
          kind: 'vocabulary',
          kindLabel: 'Словарь',
          status: 'completed',
          emoji: '👋',
        },
        {
          id: 'l2',
          title: 'Telling your age',
          kind: 'speaking',
          kindLabel: 'Говорение',
          status: 'completed',
          emoji: '🧒',
        },
        {
          id: 'l3',
          title: 'Where are you from?',
          kind: 'vocabulary',
          kindLabel: 'Словарь',
          status: 'completed',
          emoji: '🏔️',
        },
        {
          id: 'l4',
          title: 'Day by day',
          kind: 'grammar',
          kindLabel: 'Грамматика',
          status: 'in_progress',
          emoji: '🌤️',
        },
        {
          id: 'l5',
          title: 'Going places',
          kind: 'listening',
          kindLabel: 'Аудирование',
          status: 'available',
          emoji: '🏰',
        },
        {
          id: 'l6',
          title: 'Check yourself',
          kind: 'test',
          kindLabel: 'Тест',
          status: 'locked',
          emoji: '🎯',
        },
      ],
    },
    {
      id: 'unit-2',
      title: 'Unit 2',
      lessons: [
        {
          id: 'l7',
          title: 'Продукты',
          kind: 'vocabulary',
          kindLabel: 'Словарь',
          status: 'completed',
          emoji: '🍔',
        },
        {
          id: 'l8',
          title: 'Напитки',
          kind: 'vocabulary',
          kindLabel: 'Словарь',
          status: 'completed',
          emoji: '🥤',
        },
        {
          id: 'l9',
          title: 'Глагол to be',
          kind: 'grammar',
          kindLabel: 'Грамматика',
          status: 'in_progress',
          emoji: '✍️',
        },
        {
          id: 'l10',
          title: 'Супермаркет',
          kind: 'listening',
          kindLabel: 'Аудирование',
          status: 'available',
          emoji: '🛒',
        },
        {
          id: 'l11',
          title: 'Поход в магазин',
          kind: 'speaking',
          kindLabel: 'Говорение',
          status: 'locked',
          emoji: '🔒',
        },
      ],
    },
  ],
}

export const mockCourses: Course[] = [
  { id: 'c1', language: 'Английский', level: 'A1', progress: 50, color: 'blue' },
  { id: 'c2', language: 'Итальянский', level: 'B1', progress: 80, color: 'pink' },
  { id: 'c3', language: 'Турецкий', level: 'A0', progress: 8, color: 'orange' },
]

export const mockWeeklyReport: WeeklyReport = {
  activeDays: {
    completed: [true, true, false, true, true, false, true],
    label: '5 из 7',
  },
  achievement: { title: 'Орден Знаний', points: 300 },
  league: { current: 'Серебряная', previous: 'Золотая' },
  weeklyTasks: { done: 4, total: 5 },
  wordsSeen: 87,
  phrasesLearned: 164,
  lessonsCompleted: 13,
  storiesRead: 5,
}

export const mockStudyTime: StudyTime = {
  todayMinutes: 50,
  goalMinutesPerDay: 120,
  currentWeekMinutes: 50,
  previousWeekMinutes: 73,
}

export const mockExperience: ExperiencePoint[] = [
  { label: '4 недели назад', value: 240 },
  { label: '3 недели назад', value: 685 },
  { label: '2 недели назад', value: 249 },
  { label: 'Прошлая неделя', value: 50 },
  { label: 'На этой неделе', value: 303 },
]
