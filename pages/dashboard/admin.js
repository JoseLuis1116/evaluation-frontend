// frontend/pages/dashboard/admin.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function AdminDashboard() {
  const router = useRouter()
  useEffect(() => {
    const token = localStorage.getItem('token')
    const role  = localStorage.getItem('role')
    if (!token || role !== 'admin') router.replace('/')
  }, [router])

  const logout = () => {
    localStorage.clear()
    router.replace('/')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-text space-y-6 px-4">
      <h1 className="text-4xl font-heading">Dashboard: Administrador</h1>
      <p>⚙️ Aquí construirás tu vista de Administrador.</p>
      <button
        onClick={logout}
        className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
      >
        Cerrar Sesión
      </button>
    </div>
  )
}
