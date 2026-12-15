
import './LessonsPage.css'
import { useEffect, useState } from 'react'
import WebApp from '@twa-dev/sdk'
import {
  getLessons,
  type Lesson,
} from '../services/lessons'

// Перекладаємо статус уроку для інтерфейсу
function getStatusLabel(status: Lesson['status']) {
  switch (status) {
    case 'PENDING':
      return 'Очікує підтвердження'
    case 'CONFIRMED':
      return 'Підтверджено'
    case 'REJECTED':
      return 'Відхилено'
    default:
      return status
  }
}

// Форматуємо дату
function formatDate(date: string) {
  return new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Kyiv',
  }).format(new Date(date))
}

// Форматуємо час початку та завершення уроку
function formatTime(date: string, duration: number) {
  const start = new Date(date)
  const end = new Date(
    start.getTime() + duration * 60000
  )

  const formatter = new Intl.DateTimeFormat('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Kyiv',
  })

  return `${formatter.format(start)} — ${formatter.format(end)}`
}

function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isActive = true

    async function loadLessons() {
      const initData = WebApp.initData

      // Перевіряємо, чи відкритий застосунок через Telegram
      if (!initData) {
        setError('Відкрийте застосунок через Telegram, щоб переглянути уроки.')
        setLoading(false)
        return
      }

      try {
        const data = await getLessons(initData)

        if (isActive) {
          setLessons(data)
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : 'Не вдалося завантажити уроки'
          )
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadLessons()

    return () => {
      isActive = false
    }
  }, [])

  return (
    <section className="dashboard">
      <div className="section-heading">
        <h2>Мої уроки</h2>
        <span>03 / LESSONS</span>
      </div>

      <div className="dashboard-card">
        <p>ІСТОРІЯ НАВЧАННЯ</p>

        {loading && (
          <h3>Завантажуємо уроки...</h3>
        )}

        {!loading && error && (
          <div>
            <h3>Не вдалося завантажити уроки</h3>
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && lessons.length === 0 && (
          <div>
            <h3>Тут поки немає уроків</h3>
            <span>
              Після запису на заняття тут з'являться
              дата, час, викладач та статус уроку.
            </span>
          </div>
        )}

        {!loading && !error && lessons.length > 0 && (
          <div className="lessons-list">
            {lessons.map((lesson) => (
              <article
                className="lesson-item"
                key={lesson.id}
              >
                <div className="lesson-info">
                  <span className="lesson-date">
                    {formatDate(lesson.startsAt)}
                  </span>

                  <h3>{lesson.title}</h3>

                  <span className="lesson-time">
                    {formatTime(
                      lesson.startsAt,
                      lesson.durationMinutes
                    )}
                  </span>

                  <span className="lesson-teacher">
                    Викладач: {lesson.teacher.name}
                  </span>

                  {lesson.price !== null && (
                    <span className="lesson-price">
                      {lesson.price} ₴
                    </span>
                  )}
                </div>

                <span
                  className={`lesson-status lesson-status-${lesson.status.toLowerCase()}`}
                >
                  {getStatusLabel(lesson.status)}
                </span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default LessonsPage
