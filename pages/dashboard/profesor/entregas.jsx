import { useEffect, useState } from 'react'
import DashboardLayout from '../../../components/DashboardLayout'
import { MENU } from '../../../config/menu'
import { useAuthGuard } from '../../../lib/auth'
import api from '../../../lib/api'

export default function EntregasProfesor() {
  const { ready, logout } = useAuthGuard(['profesor'])
  const [activities, setActivities] = useState([])
  const [actSel, setActSel] = useState('')
  const [submissions, setSubmissions] = useState([])

  useEffect(() => {
    if (!ready) return
    api.get('/api/activities/?mine=1').then(r=>setActivities(r.data||[])) // actividades de cursos del profe
  }, [ready])

  useEffect(() => {
    if (!actSel) { setSubmissions([]); return }
    api.get(`/api/submissions/?activity=${actSel}`).then(r=>setSubmissions(r.data||[]))
  }, [actSel])

  const grade = async (id, grade) => {
    await api.patch(`/api/submissions/${id}/`, { grade })
    setSubmissions(submissions.map(s=>s.id===id ? { ...s, grade } : s))
  }

  if (!ready) return null
  return (
    <DashboardLayout title="Entregas" menu={MENU.profesor} onLogout={logout}>
      <div className="p-4 border rounded-xl space-y-4">
        <div className="flex gap-3">
          <select
            className="bg-transparent border rounded-lg px-3 py-2"
            value={actSel}
            onChange={e=>setActSel(e.target.value)}
          >
            <option value="">— Selecciona actividad —</option>
            {activities.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
          <button className="text-sm underline" onClick={()=>actSel && setActSel(actSel)}>Actualizar</button>
        </div>

        <table className="w-full text-sm">
          <thead className="text-white/60">
            <tr>
              <th className="text-left py-2">Estudiante</th>
              <th className="text-left py-2">Archivo</th>
              <th className="text-left py-2">Fecha</th>
              <th className="text-left py-2">Nota</th>
              <th className="text-left py-2">Calificar</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map(s=>(
              <tr key={s.id} className="border-t border-white/10">
                <td className="py-2">{s.student_username}</td>
                <td className="py-2">
                  <a className="underline" href={s.file_url} target="_blank" rel="noreferrer">Ver</a>
                </td>
                <td className="py-2">{new Date(s.created_at).toLocaleString()}</td>
                <td className="py-2">{s.grade ?? '—'}</td>
                <td className="py-2">
                  <input
                    type="number" min={0} max={s.max_points || 100}
                    defaultValue={s.grade ?? ''}
                    className="w-20 bg-transparent border rounded-lg px-2 py-1"
                    onBlur={(e)=>grade(s.id, Number(e.target.value))}
                  />
                </td>
              </tr>
            ))}
            {!submissions.length && (
              <tr><td colSpan={5} className="py-6 text-center text-white/60">Sin entregas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  )
}
