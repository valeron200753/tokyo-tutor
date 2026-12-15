

// Можливі статуси уроку
export type LessonStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'

// Один урок
export interface Lesson {
  id: number
  title: string
  startsAt: string
  durationMinutes: number
  price: number | null
  status: LessonStatus

  teacher: {
    id: number
    name: string
  }

  student: {
    id: number
    name: string
  }
}

// Формат відповіді backend
interface LessonsResponse {
  success: boolean
  lessons: Lesson[]
  error?: string
}

// Отримуємо уроки авторизованого користувача
export async function getLessons(
  initData: string
): Promise<Lesson[]> {
  const response = await fetch('/api/lessons', {
    headers: {
      'X-Telegram-Init-Data': initData,
    },
  })

  const data: LessonsResponse = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || 'Не вдалося завантажити уроки'
    )
  }

  return data.lessons
}

// Формат відповіді після бронювання
interface BookLessonResponse {
  success: boolean
  message?: string
  lesson?: Lesson
  error?: string
}

// Бронюємо доступний час
export async function bookLesson(
  scheduleId: number,
  initData: string
): Promise<Lesson> {
  const response = await fetch('/api/lessons', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Init-Data': initData,
    },
    body: JSON.stringify({ scheduleId }),
  })

  const data: BookLessonResponse = await response.json()

  if (!response.ok || !data.success || !data.lesson) {
    throw new Error(data.error || 'Не вдалося забронювати урок')
  }

  return data.lesson
}

// Формат відповіді після зміни статусу
interface UpdateLessonStatusResponse {
  success: boolean
  message?: string
  lesson?: {
    id: number
    status: LessonStatus
  }
  error?: string
}

// Підтверджуємо або відхиляємо заявку
export async function updateLessonStatus(
  lessonId: number,
  status: 'CONFIRMED' | 'REJECTED',
  initData: string
): Promise<void> {
  const response = await fetch(
    `/api/lessons/${lessonId}/status`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-Telegram-Init-Data': initData,
      },
      body: JSON.stringify({ status }),
    }
  )

  const data: UpdateLessonStatusResponse =
    await response.json()

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || 'Не вдалося змінити статус заняття'
    )
  }
}