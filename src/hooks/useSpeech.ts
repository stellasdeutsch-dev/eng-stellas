import { useEffect, useState } from 'react'
import { useReviewStore } from '@/store/useReviewStore'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Голоса подгружаются асинхронно, поэтому подписываемся на их появление */
export function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  useEffect(() => {
    if (!supported) return
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load)
  }, [])

  return voices
}

/** Турецкие голоса системы — только они читают слова верно */
export function useTurkishVoices(): SpeechSynthesisVoice[] {
  return useVoices().filter((v) => v.lang.toLowerCase().startsWith('tr'))
}

/** Произносит текст выбранным голосом; уважает настройки пользователя */
export function speak(text: string, voiceURI?: string) {
  if (!supported) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'tr-TR'
  utterance.rate = 0.9
  const voices = window.speechSynthesis.getVoices()
  const chosen =
    (voiceURI && voices.find((v) => v.voiceURI === voiceURI)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('tr'))
  if (chosen) utterance.voice = chosen
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

export function useSpeak() {
  const voiceURI = useReviewStore((s) => s.settings.voiceURI)
  return (text: string) => speak(text, voiceURI)
}

export const speechSupported = supported
