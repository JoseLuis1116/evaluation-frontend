// frontend/pages/login.js
import { useState } from 'react'
import axios from 'axios'
import { useRouter } from 'next/router'

export default function Login() {
  const router = useRouter()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await axios.post(
        'http://localhost:8000/api/auth/login/',
        form
      )
      localStorage.setItem('token', data.access)
      localStorage.setItem('role',  data.role)
      router.push(`/dashboard/${data.role}`)
    } catch {
      alert('Usuario o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-bg p-8 rounded-xl w-full max-w-md drop-shadow-2xl">
        {/* Logo/Icono */}
        <div className="flex justify-center mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-16 h-16 text-primary"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 4.5c-7.168 0-9.72 5.568-9.72 6.478 0 .91 2.552 6.478 9.72 6.478s9.72-5.568 9.72-6.478c0-.91-2.552-6.478-9.72-6.478z" />
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />
          </svg>
        </div>

        <h1 className="text-2xl font-heading text-center text-text mb-6">
          Iniciar sesión en <span className="text-primary">EvaluaTion</span>
        </h1>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Username */}
          <div>
            <label className="block text-subtext mb-1">Usuario</label>
            <div className="flex items-center border border-gray-600 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-primary">
              <input
                name="username"
                placeholder="Ingresa tu usuario"
                className="bg-transparent flex-1 text-text placeholder-gray-500 outline-none"
                value={form.username}
                onChange={handleChange}
                required
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5 text-gray-400"
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M16 12a4 4 0 10-8 0 4 4 0 008 0z" />
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M4 20a8 8 0 0116 0" />
              </svg>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-subtext mb-1">Contraseña</label>
            <div className="flex items-center border border-gray-600 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-primary">
              <input
                name="password"
                type={showPwd ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                className="bg-transparent flex-1 text-text placeholder-gray-500 outline-none"
                value={form.password}
                onChange={handleChange}
                required
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                onClick={() => setShowPwd(!showPwd)}
                className="w-5 h-5 text-gray-400 cursor-pointer"
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                {showPwd ? (
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M13.875 18.825A10.05 10.05 0 0112 19.5c-7.168 0-9.72-5.568-9.72-6.478a10.037 10.037 0 012.083-3.01m2.9-1.89A9.955 9.955 0 0112 4.5c7.168 0 9.72 5.568 9.72 6.478a10.058 10.058 0 01-4.45 4.752M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S3.732 16.057 2.458 12z" />
                )}
              </svg>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
          >
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="mt-6 text-center text-subtext">
          ¿No tienes cuenta?{' '}
          <span
            onClick={() => router.push('/register')}
            className="text-secondary hover:underline cursor-pointer"
          >
            Regístrate
          </span>
        </p>
      </div>
    </div>
  )
}
