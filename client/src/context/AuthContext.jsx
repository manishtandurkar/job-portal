import { createContext, useContext, useState, useEffect } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authService.checkAuth()
      .then(data => { if (data.logged_in) setUser({ username: data.username }) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password, remember) => {
    const data = await authService.login(username, password, remember)
    setUser({ username: data.username })
    return data
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
