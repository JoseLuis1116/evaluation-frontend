import { useEffect, useState } from 'react'
import DashboardLayout from '../../../components/DashboardLayout'
import { MENU } from '../../../config/menu'
import { useAuthGuard } from '../../../lib/auth'
import api from '../../../lib/api'

export default function ActividadesProfesor() {
  const { ready, logout } = useAuthGuard(['profesor'])
  const [cursos, setCursos] = useState([])
  const [modulos, setModulos] = useState([])
  const [cursoSel, setCursoSel] = useState('')
  const [modSel, setModSel] = useState('')
  const [acts, setActs] = useState([])
  const [form, setForm] = useState({ title:'', deadline:'', points:100, description:'' })

  useEffect(() => {
    if (!ready) return
    api.get('/api/courses/?mine=1').then(r=>setCursos(r.data||[]))
  }, [ready])

  useEffect(() => {
    if (!cursoSel) { setModulos([]); setModSel(''); setActs([]); return }
    api.get(`/api/modules/?course=${cursoSel}`).then(r=>setModulos(r.data||[]))
  }, [cursoSel])

  useEffect(() => {
    if (!modSel) { setActs([]); return }
    api.get(`/api/activities/?module=${modSel}`).then(r=>setActs(r.data||[]))
  }, [modSel])

  const createAct = async (e) => {
    e.preventDefault()
    if (!modSel) return alert('Selecciona un módulo')
    await api.post('/api/activities/', { ...form, module: modSel })
    setForm({ title:'', deadline:'', points:100, description:'' })
    const { data } = await api.get(`/api/activities/?module=${modSel}`)
    setActs(data || [])
  }

  const deleteAct = async (id) => {
    if (!confirm('¿Eliminar actividad?')) return
    await api.delete(`/api/activities/${id}/`)
    setActs(acts.filter(a=>a.id!==id))
  }

  if (!ready) return null
  return (
    <DashboardLayout title="Actividades" menu={MENU.profesor} onLogout={logout}>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-4 border rounded-xl space-y-3">
          <div className="font-semibold">Filtrar</div>
          <select
            className="w-full bg-transparent border rounded-lg px-3 py-2"
            value={cursoSel}
            onChange={e=>setCursoSel(e.target.value)}
          >
            <option value="">— Selecciona curso —</option>
            {cursos.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select
            className="w-full bg-transparent border rounded-lg px-3 py-2"
            value={modSel}
            onChange={e=>setModSel(e.target.value)}
            disabled={!modulos.length}
          >
            <option value="">— Selecciona módulo —</option>
            {modulos.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}
          </select>

          <div className="h-px bg-white/10 my-2" />

          <div className="font-semibold">Nueva actividad</div>
          <form onSubmit={createAct} className="space-y-2">
            <input
              className="w-full bg-transparent border rounded-lg px-3 py-2"
              placeholder="Título"
              value={form.title}
              onChange={e=>setForm({...form, title:e.target.value})}
              required
            />
            <input
              type="datetime-local"
              className="w-full bg-transparent border rounded-lg px-3 py-2"
              value={form.deadline}
              onChange={e=>setForm({...form, deadline:e.target.value})}
              required
            />
            <input
              type="number"
              className="w-full bg-transparent border rounded-lg px-3 py-2"
              value={form.points}
              onChange={e=>setForm({...form, points:Number(e.target.value)})}
              min={1}
              step={1}
              placeholder="Puntaje"
            />
            <textarea
              className="w-full bg-transparent border rounded-lg px-3 py-2"
              placeholder="Descripción"
              value={form.description}
              onChange={e=>setForm({...form, description:e.target.value})}
              rows={3}
            />
            <button className="px-4 py-2 rounded-lg bg-[#5b87f5]">Crear</button>
          </form>
        </div>

        <div className="md:col-span-2 p-4 border rounded-xl">
          <div className="font-semibold mb-3">Actividades del módulo</div>
          <table className="w-full text-sm">
            <thead className="text-white/60">
              <tr>
                <th className="text-left py-2">Título</th>
                <th className="text-left py-2">Entrega</th>
                <th className="text-left py-2">Puntos</th>
                <th className="text-left py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {acts.map(a=>(
                <tr key={a.id} className="border-t border-white/10">
                  <td className="py-2">{a.title}</td>
                  <td className="py-2">{new Date(a.deadline).toLocaleString()}</td>
                  <td className="py-2">{a.points}</td>
                  <td className="py-2">
                    <button onClick={()=>deleteAct(a.id)} className="text-red-400 hover:underline">
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {!acts.length && (
                <tr><td colSpan={4} className="py-6 text-center text-white/60">Sin actividades</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
