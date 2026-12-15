import './SchedulePage.css'
import { useEffect, useState, type FormEvent } from 'react'
import { getTelegramInitData } from '../utils/telegram'
import {
  getSchedule,
  createSchedule,
  type ScheduleSlot,
} from '../services/schedule'
import { bookLesson } from '../services/lessons'


function SchedulePage({ userRole }: { userRole: string }) {
  const [schedule, setSchedule] = useState<ScheduleSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingId, setBookingId] = useState<number | null>(null)
  const [bookingMessage, setBookingMessage] = useState('')


  // Дані форми створення розкладу
const [slotDate, setSlotDate] = useState(() => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
});
const [startTime, setStartTime] = useState('10:00')
const [endTime, setEndTime] = useState('11:00')
const [slotNote, setSlotNote] = useState('')

const [creatingSlot, setCreatingSlot] = useState(false)
const [createMessage, setCreateMessage] = useState('')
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
   const initData = getTelegramInitData()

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




  // Створюємо новий вільний часовий слот
async function handleCreateSlot(event: FormEvent<HTMLFormElement>) {
  event.preventDefault()

  const initData = getTelegramInitData()

  if (!initData) {
    setCreateMessage(
      'Відкрийте застосунок через Telegram, щоб додати час.'
    )
    return
  }

  if (!slotDate || !startTime || !endTime) {
    setCreateMessage('Заповніть дату та час заняття.')
    return
  }

  const startsAt = new Date(
    `${slotDate}T${startTime}`
  ).toISOString()

  const endsAt = new Date(
    `${slotDate}T${endTime}`
  ).toISOString()

  if (new Date(startsAt) <= new Date()) {
    setCreateMessage('Не можна додати час у минулому.')
    return
  }

  if (new Date(endsAt) <= new Date(startsAt)) {
    setCreateMessage('Час завершення має бути пізніше початку.')
    return
  }

  try {
    setCreatingSlot(true)
    setCreateMessage('')

    await createSchedule(
      startsAt,
      endsAt,
      slotNote,
      initData
    )

    const updatedSchedule = await getSchedule()
    setSchedule(updatedSchedule)

    setSlotNote('')
    setCreateMessage('Вільний час успішно додано!')
  } catch (err) {
    setCreateMessage(
      err instanceof Error
        ? err.message
        : 'Не вдалося створити часовий слот'
    )
  } finally {
    setCreatingSlot(false)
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
        {!loading && !error && schedule.length === 0 && userRole === 'TEACHER' && (
  <div className="schedule-empty-teacher">
    <h3>У розкладі поки немає вільних годин</h3>
    <span>Додайте перший доступний час за допомогою форми нижче.</span>
  </div>
)}
        {/* Форма створення розкладу для викладача */}
{userRole === 'TEACHER' && (
  <div className="schedule-create">
    <h3>Додати вільний час</h3>

    <form
      className="schedule-create-form"
      onSubmit={handleCreateSlot}
    >
     {/* Дата заняття */}
<label className="schedule-form-field schedule-form-date">
  Дата заняття
  <input
    type="date"
    value={slotDate}
    onChange={(event) => setSlotDate(event.target.value)}
    required
  />
</label>

{/* Час заняття */}
<div className="schedule-form-times">
  <label className="schedule-form-field">
    Початок
    <input
      type="time"
      value={startTime}
      onChange={(event) => setStartTime(event.target.value)}
      required
    />
  </label>

  <label className="schedule-form-field">
    Завершення
    <input
      type="time"
      value={endTime}
      onChange={(event) => setEndTime(event.target.value)}
      required
    />
  </label>
</div>

{/* Примітка */}
<label className="schedule-form-field schedule-form-note">
  Примітка (необов'язково)
  <input
    type="text"
    value={slotNote}
    onChange={(event) => setSlotNote(event.target.value)}
    placeholder="Наприклад: JavaScript, рівень початковий"
    maxLength={500}
  />
</label>

      <button
        type="submit"
        className="schedule-form-submit"
        disabled={creatingSlot}
      >
        {creatingSlot ? 'Додаємо...' : 'Додати в розклад'}
      </button>
    </form>

    {createMessage && (
      <p className="booking-message">
        {createMessage}
      </p>
    )}
  </div>
)}

        {loading && (
          <h3>Завантажуємо розклад...</h3>
        )}

        {!loading && error && (
          <div>
            <h3>Не вдалося завантажити розклад</h3>
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && schedule.length === 0 && userRole !== 'TEACHER' && (
          <div>
            <h3>
  {userRole === 'TEACHER'
    ? 'У розкладі поки немає вільних годин'
    : 'Вільних годин поки немає'}
</h3>

<span>
  {userRole === 'TEACHER'
    ? 'Додайте перший вільний час за допомогою форми вище.'
    : 'Коли викладач додасть доступний час, він з’явиться тут.'}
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

                  {userRole === 'STUDENT' && (
  <button
    className="schedule-book-button"
    onClick={() => handleBooking(slot.id)}
    disabled={bookingId !== null}
  >
    {bookingId === slot.id
      ? 'Бронюємо...'
      : 'Забронювати'}
  </button>
)}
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
