// frontend/pages/index.js
import { useRouter } from 'next/router'

export default function Landing() {
  const router = useRouter()
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center text-text space-y-6 px-4">
      <h1 className="text-5xl font-heading">Evaluation</h1>
      <p className="max-w-lg text-subtext">
        Bienvenido a Evaluation, mezcla de evaluación y monitoreo de atención.
      </p>
      <div className="space-x-4">
        <button
          onClick={() => router.push('/login')}
          className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
        >
          Iniciar sesión
        </button>
        <button
          onClick={() => router.push('/register')}
          className="px-6 py-3 rounded-xl border-2 border-secondary text-secondary font-medium hover:bg-secondary hover:text-white transition"
        >
          Registrarse
        </button>
      </div>
    </div>
  )
}
