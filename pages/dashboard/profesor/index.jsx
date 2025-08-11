import { useEffect, useState } from 'react'
import DashboardLayout from '../../../components/DashboardLayout'
import { MENU } from '../../../config/menu'     // ← aquí estaba el fallo
import { useAuthGuard } from '../../../lib/auth'
import api from '../../../lib/api'

export default function CursosProfesor() {
  const { ready, logout } = useAuthGuard(['profesor'])
  const [cursos, setCursos] = useState([])
  const [form, setForm] = useState({ name: '', code: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchCursos = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/api/courses/?mine=1') // ← cursos del profesor
      setCursos(data || [])
    } catch (e) {
      setError('No se pudieron cargar los cursos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (ready) fetchCursos() }, [ready])

  const createCurso = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await api.post('/api/courses/', form) // {name, code}
      setForm({ name: '', code: '' })
      fetchCursos()
    } catch (e) {
      setError('Error al crear curso')
    }
  }

  const deleteCurso = async (id) => {
    if (!confirm('¿Eliminar curso?')) return
    try {
      await api.delete(`/api/courses/${id}/`)
      setCursos(cursos.filter(c => c.id !== id))
    } catch {
      alert('No se pudo eliminar')
    }
  }

  if (!ready) return null
  return (
    <DashboardLayout title="Cursos (CRUD)" menu={MENU.profesor} onLogout={logout}>
      <div className="grid md:grid-cols-3 gap-6">
        <form onSubmit={createCurso} className="p-4 border rounded-xl space-y-3">
          <div className="font-semibold">Nuevo curso</div>
          <input
            className="w-full bg-transparent border rounded-lg px-3 py-2"
            placeholder="Nombre del curso"
            value={form.name}
            onChange={e=>setForm({...form, name:e.target.value})}
            required
          />
          <input
            className="w-full bg-transparent border rounded-lg px-3 py-2"
            placeholder="Código (ej. DG-101)"
            value={form.code}
            onChange={e=>setForm({...form, code:e.target.value})}
            required
          />
          <button className="px-4 py-2 rounded-lg bg-[#5b87f5]">Crear</button>
          {error && <div className="text-red-400 text-sm">{error}</div>}
        </form>

        <div className="md:col-span-2 p-4 border rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold">Mis cursos</div>
            <button onClick={fetchCursos} className="text-sm underline">Actualizar</button>
          </div>
          {loading ? <div>Cargando…</div> : (
            <table className="w-full text-sm">
              <thead className="text-white/60">
                <tr>
                  <th className="text-left py-2">Curso</th>
                  <th className="text-left py-2">Código</th>
                  <th className="text-left py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cursos.map(c=>(
                  <tr key={c.id} className="border-t border-white/10">
                    <td className="py-2">{c.name}</td>
                    <td className="py-2">{c.code}</td>
                    <td className="py-2">
                      <button
                        onClick={()=>deleteCurso(c.id)}
                        className="text-red-400 hover:underline"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {!cursos.length && (
                  <tr><td colSpan={3} className="py-6 text-center text-white/60">Sin cursos</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
