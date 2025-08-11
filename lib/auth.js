// lib/auth.js
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'

export function useAuthGuard(allowedRoles = []) {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const token = localStorage.getItem('token')
    const role  = localStorage.getItem('role')

    if (!token) {
      router.replace('/login')
      return
    }
    if (allowedRoles.length && !allowedRoles.includes(role)) {
      router.replace(`/dashboard/${role || ''}`)
      return
    }
    setReady(true)
  }, [router, allowedRoles])

  const logout = () => {
    localStorage.clear()
    router.replace('/')
  }

  return { ready, logout }
}
