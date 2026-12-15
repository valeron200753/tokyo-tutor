
import './SchedulePage.css'
import { useEffect, useState } from 'react'
import WebApp from '@twa-dev/sdk'
import {
  getSchedule,
  type ScheduleSlot,
} from '../services/schedule'
import { bookLesson } from '../services/lessons'

function SchedulePage() {
  const [schedule, setSchedule] = useState<ScheduleSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingId, setBookingId] = useState<number | null>(null)
  const [bookingMessage, setBookingMessage] = useState('')

  // Завантажуємо розклад
  useEffect(() => {
    let isActive = true

    async function loadSchedule() {
      try {
        setLoading(true)
        setError('')

        const data = await getSchedule()

        if (isActive) {
          setSchedule(data)
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : 'Не вдалося завантажити розклад'
          )
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadSchedule()

    return () => {
      isActive = false
    }
  }, [])

  // Бронюємо вибраний час
  async function handleBooking(scheduleId: number) {
    const initData = WebApp.initData

    if (!initData) {
      setBookingMessage(
        'Відкрийте застосунок через Telegram, щоб забронювати урок.'
      )
      return
    }

    try {
      setBookingId(scheduleId)
      setBookingMessage('')

      await bookLesson(scheduleId, initData)

      // Оновлюємо розклад після успішного бронювання
      const updatedSchedule = await getSchedule()
      setSchedule(updatedSchedule)

      setBookingMessage('Урок успішно заброньовано! Очікуйте підтвердження викладача.')
    } catch (err) {
      setBookingMessage(
        err instanceof Error
          ? err.message
          : 'Не вдалося забронювати урок'
      )
    } finally {
      setBookingId(null)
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

  // Форматуємо час
  function formatTime(date: string) {
    return new Intl.DateTimeFormat('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Kyiv',
    }).format(new Date(date))
  }

  return (
    <section className="dashboard">
      <div className="section-heading">
        <h2>Мій розклад</h2>
        <span>02 / SCHEDULE</span>
      </div>

      <div className="dashboard-card">
        <p>НАВЧАЛЬНИЙ КАЛЕНДАР</p>

        {loading && (
          <h3>Завантажуємо розклад...</h3>
        )}

        {!loading && error && (
          <div>
            <h3>Не вдалося завантажити розклад</h3>
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && schedule.length === 0 && (
          <div>
            <h3>Вільних годин поки немає</h3>
            <span>
              Коли викладач додасть доступний час,
              він з'явиться тут.
            </span>
          </div>
        )}

        {bookingMessage && (
          <p className="booking-message">
            {bookingMessage}
          </p>
        )}

        {!loading && !error && schedule.length > 0 && (
          <div className="schedule-list">
            {schedule.map((slot) => (
              <article
                className="schedule-slot"
                key={slot.id}
              >
                <div>
                  <span className="schedule-date">
                    {formatDate(slot.startsAt)}
                  </span>

                  <h3>
                    {formatTime(slot.startsAt)}
                    {' — '}
                    {formatTime(slot.endsAt)}
                  </h3>

                  {slot.note && (
                    <span className="schedule-note">
                      {slot.note}
                    </span>
                  )}
                </div>

                <div className="schedule-actions">
                  <span className="schedule-status">
                    Вільно
                  </span>

                  <button
                    className="schedule-book-button"
                    onClick={() => handleBooking(slot.id)}
                    disabled={bookingId !== null}
                  >
                    {bookingId === slot.id
                      ? 'Бронюємо...'
                      : 'Забронювати'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default SchedulePage
