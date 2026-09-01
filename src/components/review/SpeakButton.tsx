import { Volume2 } from 'lucide-react'
import { speechSupported, useSpeak } from '@/hooks/useSpeech'

interface SpeakButtonProps {
  text: string
  className?: string
}

/** Озвучка слова системным синтезатором; голос выбирается в настройках */
export function SpeakButton({ text, className = '' }: SpeakButtonProps) {
  const speak = useSpeak()
  if (!speechSupported) return null

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        speak(text)
      }}
      aria-label={`Произнести «${text}»`}
      className={`flex size-9 items-center justify-center rounded-full bg-surface-3 text-ink-secondary transition-colors hover:bg-accent-tint hover:text-accent ${className}`}
    >
      <Volume2 className="size-[18px]" strokeWidth={2} />
    </button>
  )
}
