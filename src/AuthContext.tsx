import {
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { firebaseAuth } from './firebase.js'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(firebaseAuth !== null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!firebaseAuth) return

    return onAuthStateChanged(
      firebaseAuth,
      (nextUser) => {
        setUser(nextUser)
        setLoading(false)
        setError('')
        if (nextUser && ['#login', '#register', '#forgot-password'].includes(window.location.hash)) {
          window.location.hash = '#beranda'
        }
      },
      (authError) => {
        setError(`Tidak dapat memeriksa sesi Firebase: ${authError.message}`)
        setLoading(false)
      },
    )
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, error }}>
      {children}
    </AuthContext.Provider>
  )
}
