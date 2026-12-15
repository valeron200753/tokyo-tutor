export interface User {
  id: number
  telegramId: string | null
  name: string
  role: string
  createdAt: string
}

interface AuthResponse {
  message: string
  user: User
}

export async function authenticateUser(
  initData: string
): Promise<User> {
  const response = await fetch('/api/users', {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify({ initData }),
  })

  const data: AuthResponse & { error?: string } =
    await response.json()

  if (!response.ok) {
    throw new Error(
      data.error || 'Помилка авторизації'
    )
  }

  return data.user
}
