import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import api from '../services/api'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch((error) => {
        if (error.response?.status !== 401) {
          setAuthError('Could not connect to the Self Tracker API.')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    setUser(data.user)
    setAuthError('')
  }, [])

  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details)
    setUser(data.user)
    setAuthError('')
  }, [])

  const logout = useCallback(async () => {
    await api.post('/auth/logout')
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me')
    setUser(data.user)
  }, [])

  const value = useMemo(
    () => ({ user, loading, authError, login, register, logout, refreshUser }),
    [user, loading, authError, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export { AuthProvider }
