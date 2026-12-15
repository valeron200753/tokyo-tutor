
// Опис одного часового слота
export interface ScheduleSlot {
  id: number
  startsAt: string
  endsAt: string
  status: string
  note: string | null
}

// Формат відповіді backend
interface ScheduleResponse {
  success: boolean
  schedule: ScheduleSlot[]
  error?: string
}

// Отримуємо доступні часові слоти
export async function getSchedule(): Promise<ScheduleSlot[]> {
  const response = await fetch('/api/schedule')

  const data: ScheduleResponse = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Не вдалося завантажити розклад')
  }

  return data.schedule
}
