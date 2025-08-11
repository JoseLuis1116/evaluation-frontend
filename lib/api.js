// frontend/lib/api.js
import axios from 'axios'
const baseURL = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000'
const api = axios.create({ baseURL })
api.interceptors.request.use(cfg => {
  const t = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})
export default api
