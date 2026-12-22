'use client'

import { useEffect, useState } from 'react'

const TIME_ZONE = 'America/Argentina/Buenos_Aires'

/** HH:MM in Buenos Aires, refreshed every 15s (empty until mounted so SSR and hydration match). */
export function useBuenosAiresTime(): string {
  const [time, setTime] = useState('')
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE })
    const tick = () => setTime(formatter.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}
