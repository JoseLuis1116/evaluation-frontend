// frontend/pages/register.js
import { useState, useEffect } from 'react'
import axios from 'axios'
import { useRouter } from 'next/router'

export default function Register() {
  const router = useRouter()
  const [form, setForm] = useState({
    username: '', email: '', password: '', role: 'estudiante'
  })
  const [isAdminUser, setIsAdminUser] = useState(false)

  useEffect(() => {
    const role = typeof window !== 'undefined'
      ? localStorage.getItem('role')
      : null
    setIsAdminUser(role === 'admin')
  }, [])

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      await axios.post('http://localhost:8000/api/auth/register/', form)
      alert('Registro exitoso')
      router.push('/login')
    } catch (err) {
      if (err.response?.status === 403) {
        alert(err.response.data.detail)
      } else {
        alert('Error al registrar')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-bg p-8 rounded-xl w-full max-w-md drop-shadow-2xl">
        <div className="flex justify-center mb-6">
          <h2 className="text-3xl font-heading text-text">Evaluation</h2>
        </div>
        <h1 className="text-2xl font-heading text-center text-text mb-6">
          Registro
        </h1>
        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Usuario */}
          <div>
            <label className="block text-subtext mb-1">Usuario</label>
            <input
              name="username"
              placeholder="Ingresa tu usuario"
              className="w-full bg-transparent border border-gray-600 rounded-xl px-3 py-2 text-text placeholder-gray-500 outline-none focus:ring-2 focus:ring-primary"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>
          {/* Email */}
          <div>
            <label className="block text-subtext mb-1">Email</label>
            <input
              name="email"
              type="email"
              placeholder="Ingresa tu correo"
              className="w-full bg-transparent border border-gray-600 rounded-xl px-3 py-2 text-text placeholder-gray-500 outline-none focus:ring-2 focus:ring-primary"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          {/* Contraseña */}
          <div>
            <label className="block text-subtext mb-1">Contraseña</label>
            <input
              name="password"
              type="password"
              placeholder="Crea una contraseña"
              className="w-full bg-transparent border border-gray-600 rounded-xl px-3 py-2 text-text placeholder-gray-500 outline-none focus:ring-2 focus:ring-primary"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          {/* Rol */}
          <div>
            <label className="block text-subtext mb-1">Rol</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full bg-transparent border border-gray-600 rounded-xl px-3 py-2 text-text outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="estudiante">Estudiante</option>
              <option value="profesor">Profesor</option>
              {isAdminUser && (
                <option value="admin">Administrador</option>
              )}
            </select>
          </div>
          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
          >
            Registrarse
          </button>
        </form>
      </div>
    </div>
  )
}
