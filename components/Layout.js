import Link from 'next/link'
import dynamic from 'next/dynamic'
const Cookies = dynamic(() => import('js-cookie'), { ssr: false })
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

export default function Layout({ children }) {
  const router = useRouter()
  const [username, setUsername] = useState(null)

  useEffect(() => {
    const token = Cookies.get('token')
    if (!token && router.pathname !== '/login' && router.pathname !== '/register') {
      router.push('/login')
    }
    // Podrías decodificar el token para obtener el username
  }, [])

  const logout = () => {
    Cookies.remove('token')
    router.push('/login')
  }

  return (
    <Layout>
    <>
      <header>
        <nav>
          <Link href="/">Home</Link> |{' '}
          <Link href="/activity">Actividad</Link> |{' '}
          <Link href="/monitor">Monitoreo</Link> |{' '}
          {username && <button onClick={logout}>Logout</button>}
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <p>Proyecto DSS1 – 2025</p>
      </footer>
    </>
    </Layout>
  )
}
