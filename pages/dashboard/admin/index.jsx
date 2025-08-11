// pages/dashboard/admin/index.jsx
import { useEffect, useState } from 'react'
import DashboardLayout from '../../../components/DashboardLayout'
import { MENU } from '../../../config/menu'
import { useAuthGuard } from '../../../lib/auth'
import api from '../../../lib/api'

const ROLES = ['profesor', 'estudiante']   // solo roles “operativos”

export default function AdminUsuarios() {
  const { ready, logout } = useAuthGuard(['admin'])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    username: '', email: '', role: 'profesor', password: ''
  })

  const [editing, setEditing] = useState(null) // id en edición
  const [editData, setEditData] = useState({ email: '', role: '', password: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/api/admin/users/')
      setUsers(data)
    } catch (e) {
      if (e?.response?.status === 401) { localStorage.clear(); location.href='/login' }
      else alert('No se pudo cargar la lista.')
    } finally { setLoading(false) }
  }

  useEffect(() => { if (ready) load() }, [ready])

  const createUser = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      await api.post('/api/admin/users/', form)
      setForm({ username: '', email: '', role: 'profesor', password: '' })
      await load()
    } catch (e) {
      alert(e?.response?.data?.detail || 'No se pudo crear el usuario.')
    } finally { setCreating(false) }
  }

  const startEdit = (u) => {
    setEditing(u.id)
    const role = u.role && ROLES.includes(u.role) ? u.role : 'estudiante'
    setEditData({ email: u.email || '', role, password: '' })
  }

  const saveEdit = async (id) => {
    setSaving(true)
    try {
      await api.patch(`/api/admin/users/${id}/`, editData) // parcial
      setEditing(null)
      await load()
    } catch (e) {
      const msg = e?.response?.data?.detail
        || e?.response?.data?.role
        || e?.response?.data?.email
        || 'No se pudo guardar los cambios.'
      alert(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally { setSaving(false) }
  }

  const removeUser = async (id) => {
    if (!confirm('¿Eliminar usuario?')) return
    try {
      await api.delete(`/api/admin/users/${id}/`)
      await load()
    } catch (e) {
      alert(e?.response?.data?.detail || 'No se pudo eliminar.')
    }
  }

  if (!ready) return null

  return (
    <DashboardLayout title="Usuarios" menu={MENU.admin} onLogout={logout}>
      <div className="mb-4">
        <form onSubmit={createUser} className="flex flex-wrap gap-2 items-end">
          <div>
            <div className="text-xs text-white/70 mb-1">Usuario</div>
            <input className="bg-white/5 rounded-lg px-3 py-2"
              value={form.username}
              onChange={e=>setForm(f=>({...f, username:e.target.value}))}
              required />
          </div>
          <div>
            <div className="text-xs text-white/70 mb-1">Email</div>
            <input className="bg-white/5 rounded-lg px-3 py-2"
              value={form.email}
              onChange={e=>setForm(f=>({...f, email:e.target.value}))} />
          </div>
          <div>
            <div className="text-xs text-white/70 mb-1">Rol</div>
            <select
              className="dropdown-select bg-white/5 rounded-lg px-3 py-2"
              value={form.role}
              onChange={e=>setForm(f=>({...f, role:e.target.value}))}
            >
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <div className="text-xs text-white/70 mb-1">Password</div>
            <input type="text" className="bg-white/5 rounded-lg px-3 py-2"
              value={form.password}
              onChange={e=>setForm(f=>({...f, password:e.target.value}))}
              required />
          </div>
          <button disabled={creating} className="px-4 py-2 rounded-lg bg-[#5b87f5]">
            {creating ? 'Creando…' : '+ Nuevo usuario'}
          </button>
        </form>
      </div>

      <div className="overflow-auto rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-white/5">
            <tr>
              <th className="text-left p-3">Usuario</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Rol</th>
              <th className="text-left p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              editing === u.id ? (
                <tr key={u.id} className="border-t border-white/10">
                  <td className="p-3">{u.username}</td>
                  <td className="p-3">
                    <input className="bg-white/5 rounded-lg px-2 py-1 w-full"
                      value={editData.email}
                      onChange={e=>setEditData(d=>({...d, email:e.target.value}))}/>
                  </td>
                  <td className="p-3">
                    <select
                      className="dropdown-select bg-white/5 rounded-lg px-2 py-1"
                      value={editData.role}
                      onChange={e=>setEditData(d=>({...d, role:e.target.value}))}
                    >
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="p-3 flex gap-2">
                    <input placeholder="(opcional) nuevo password"
                      className="bg-white/5 rounded-lg px-2 py-1"
                      value={editData.password}
                      onChange={e=>setEditData(d=>({...d, password:e.target.value}))}/>
                    <button
                      disabled={saving}
                      className="px-3 py-1 rounded bg-[#5b87f5]"
                      onClick={()=>saveEdit(u.id)}
                    >
                      {saving ? 'Guardando…' : 'Guardar'}
                    </button>
                    <button className="px-3 py-1 rounded bg-white/10" onClick={()=>setEditing(null)}>Cancelar</button>
                  </td>
                </tr>
              ) : (
                <tr key={u.id} className="border-t border-white/10">
                  <td className="p-3">{u.username}</td>
                  <td className="p-3">{u.email || '-'}</td>
                  <td className="p-3">{u.role || '-'}</td>
                  <td className="p-3 flex gap-2">
                    <button className="px-3 py-1 rounded bg-white/10" onClick={()=>startEdit(u)}>Editar</button>
                    <button className="px-3 py-1 rounded bg-red-600/70" onClick={()=>removeUser(u.id)}>Eliminar</button>
                  </td>
                </tr>
              )
            ))}
            {!users.length && !loading && (
              <tr><td className="p-3 text-white/60" colSpan={4}>Sin usuarios.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  )
}
