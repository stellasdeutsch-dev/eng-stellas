export type CEFRLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export type LessonStatus = 'completed' | 'in_progress' | 'available' | 'locked'

export type LessonKind =
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'test'

export interface Lesson {
  id: string
  title: string
  kind: LessonKind
  kindLabel: string
  status: LessonStatus
  emoji: string
}

export interface Unit {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Module {
  id: string
  order: number
  title: string
  progress: number // 0..100
  units: Unit[]
}

export interface Course {
  id: string
  language: string
  level: CEFRLevel
  progress: number // 0..100
  color: 'blue' | 'pink' | 'orange'
}

export interface WeeklyReport {
  activeDays: { completed: boolean[]; label: string }
  achievement: { title: string; points: number }
  league: { current: string; previous: string }
  weeklyTasks: { done: number; total: number }
  wordsSeen: number
  phrasesLearned: number
  lessonsCompleted: number
  storiesRead: number
}

export interface StudyTime {
  todayMinutes: number
  goalMinutesPerDay: number
  currentWeekMinutes: number
  previousWeekMinutes: number
}

export interface ExperiencePoint {
  label: string
  value: number
}

export interface UserProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  registeredAt: string
  level: CEFRLevel
  streakDays: number
  totalXp: number
}

export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'phrase' | 'adverb'

export interface VocabWord {
  id: string
  word: string
  translation: string
  transcription: string
  partOfSpeech: PartOfSpeech
  topic: string
  level: CEFRLevel
  example: string
  exampleTranslation: string
}
