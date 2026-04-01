import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { api, setStoredToken, getStoredToken } from '../api'

const USER_KEY = 'hms_user'

const AuthContext = createContext(null)

function readStoredUser() {
  if (!getStoredToken()) {
    localStorage.removeItem(USER_KEY)
    return null
  }
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const login = useCallback(async (role, username, password) => {
    const data = await api.auth.login(role, username, password)
    setStoredToken(data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!(user && getStoredToken()),
      login,
      logout,
    }),
    [user, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
