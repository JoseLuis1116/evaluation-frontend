import { useEffect, useState } from 'react'
import DashboardLayout from '../../../components/DashboardLayout'
import { MENU } from '../../../config/menu'
import { useAuthGuard } from '../../../lib/auth'
import api from '../../../lib/api'

function downloadCSV(filename, rows) {
  const process = v => String(v ?? '').replace(/"/g, '""')
  const headers = Object.keys(rows[0] || {})
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => `"${process(r[h])}"`).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export default function AsistenciaProfesor() {
  const { ready, logout } = useAuthGuard(['profesor'])
  const [cursos, setCursos] = useState([])
  const [cursoSel, setCursoSel] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!ready) return
    api.get('/api/courses/?mine=1').then(r=>setCursos(r.data||[]))
  }, [ready])

  const cargar = async () => {
    if (!cursoSel) return
    setLoading(true)
    try {
      // Formato esperado desde backend:
      // [{student_id, student_username, sessions, avg_attention, last_started_at, last_ended_at}]
      const { data } = await api.get(`/api/attendance/professor-report/?course=${cursoSel}`)
      setRows(data || [])
    } finally {
      setLoading(false)
    }
  }

  const exportar = () => {
    if (!rows.length) return
    downloadCSV('reporte_asistencia.csv', rows)
  }

  if (!ready) return null
  return (
    <DashboardLayout title="Reporte de asistencia" menu={MENU.profesor} onLogout={logout}>
      <div className="p-4 border rounded-xl space-y-4">
        <div className="flex gap-3">
          <select
            className="bg-transparent border rounded-lg px-3 py-2"
            value={cursoSel}
            onChange={e=>setCursoSel(e.target.value)}
          >
            <option value="">— Selecciona curso —</option>
            {cursos.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={cargar} className="px-4 py-2 rounded-lg bg-[#5b87f5]">Cargar</button>
          <button onClick={exportar} className="px-4 py-2 rounded-lg border">Exportar CSV</button>
        </div>

        {loading ? <div>Cargando…</div> : (
          <table className="w-full text-sm">
            <thead className="text-white/60">
              <tr>
                <th className="text-left py-2">Estudiante</th>
                <th className="text-left py-2">Sesiones</th>
                <th className="text-left py-2">Promedio atención</th>
                <th className="text-left py-2">Última sesión</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r=>(
                <tr key={r.student_id} className="border-t border-white/10">
                  <td className="py-2">{r.student_username}</td>
                  <td className="py-2">{r.sessions}</td>
                  <td className="py-2">{(r.avg_attention ?? 0).toFixed(2)}</td>
                  <td className="py-2">
                    {r.last_started_at ? new Date(r.last_started_at).toLocaleString() : '—'}
                    {r.last_ended_at ? ` → ${new Date(r.last_ended_at).toLocaleString()}` : ''}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={4} className="py-6 text-center text-white/60">Sin datos</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  )
}
