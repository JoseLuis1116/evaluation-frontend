// frontend/pages/dashboard/index.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function DashboardIndex() {
  const router = useRouter()
  useEffect(() => {
    if (typeof window === 'undefined') return
    const token = localStorage.getItem('token')
    const role  = localStorage.getItem('role')
    if (!token) return router.replace('/')
    router.replace(`/dashboard/${role}`)
  }, [router])
  return null
}
