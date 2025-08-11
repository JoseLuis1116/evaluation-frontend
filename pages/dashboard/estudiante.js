import { useRouter } from 'next/router'
import { useEffect } from 'react'

export default function Estudiante() {
  const router = useRouter() // 👈 Aquí inicializas router

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    router.push('/')
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    if (!token || role !== 'estudiante') {
      router.replace('/')
    }
  }, [router])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-text space-y-6 px-4">
      <h1 className="text-4xl font-heading">Dashboard: Estudiante</h1>
      <p>🌟 Aquí construirás tu vista de Estudiante.</p>

      <div className="flex gap-3">
        <button
          onClick={() => router.push('/dashboard/estudiante/monitor')}
          className="px-6 py-3 rounded-xl bg-secondary text-white font-medium hover:opacity-90 transition"
        >
          Iniciar monitoreo
        </button>
        <button
          onClick={logout}
          className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
        >
          Cerrar Sesión
        </button>
      </div>
    </div>
  )
}
