import type { User } from '../services/users'

interface ProfilePageProps {
  user: User | null
  loading: boolean
  error: string | null
}

function ProfilePage({
  user,
  loading,
  error,
}: ProfilePageProps) {
  return (
    <section className="dashboard">
      <div className="section-heading">
        <h2>Мій профіль</h2>
        <span>05 / PROFILE</span>
      </div>

      <div className="dashboard-card">
        <p>ОСОБИСТИЙ КАБІНЕТ</p>

        {loading ? (
          <h3>Завантаження профілю...</h3>
        ) : error ? (
          <h3>{error}</h3>
        ) : user ? (
          <>
            <h3>{user.name}</h3>

            <span>
              Роль: {user.role === 'STUDENT' ? 'Учень' : user.role}
            </span>
          </>
        ) : (
          <>
            <h3>Профіль поки недоступний</h3>

            <span>
              Відкрий TOKYO TUTOR через Telegram,
              щоб авторизуватися та побачити свої дані.
            </span>
          </>
        )}
      </div>
    </section>
  )
}

export default ProfilePage