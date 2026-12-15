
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

// Створюємо новий вільний часовий слот
export async function createSchedule(
  startsAt: string,
  endsAt: string,
  note: string,
  initData: string
): Promise<ScheduleSlot> {
  const response = await fetch('/api/schedule', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Init-Data': initData,
    },
    body: JSON.stringify({
      startsAt,
      endsAt,
      note,
    }),
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || 'Не вдалося створити часовий слот'
    )
  }

  return data.schedule
}
