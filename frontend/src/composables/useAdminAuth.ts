import { adminLogin } from '@/services/api'

const ADMIN_SESSION_KEY = 'skyscraper-comics-admin-session'
const ADMIN_TOKEN_KEY = 'skyscraper-comics-admin-token'

export const isAdminAuthenticated = () => sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true'

export const getAdminToken = (): string | null => sessionStorage.getItem(ADMIN_TOKEN_KEY)

export const signInAdmin = async (
  email: string,
  password: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    const result = await adminLogin(email, password)
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'true')
    if (result.token) sessionStorage.setItem(ADMIN_TOKEN_KEY, result.token)
    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Login failed.' }
  }
}

export const signOutAdmin = () => {
  sessionStorage.removeItem(ADMIN_SESSION_KEY)
  sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}
