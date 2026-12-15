
function HomePage() {
  return (
    <>
      <section className="welcome">
        <p className="welcome-label">
          ВАШ НАВЧАЛЬНИЙ ПРОСТІР
        </p>

        <h1>
          Навчайся.
          <br />
          Розвивайся<span>.</span>
        </h1>

        <p className="welcome-description">
          Уроки, розклад та домашні завдання —
          усе в одному місці.
        </p>
      </section>

      <section className="dashboard">
        <div className="section-heading">
          <h2>Мій простір</h2>
          <span>01 / DASHBOARD</span>
        </div>

        <div className="dashboard-card">
          <p>НАСТУПНИЙ УРОК</p>
          <h3>Поки немає запланованих уроків</h3>
          <span>
            Тут з'явиться інформація про твоє заняття.
          </span>
        </div>
      </section>
    </>
  )
}

export default HomePage
