// frontend/pages/dashboard/estudiante/monitor.js
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import api from '@/lib/api' // ajusta la ruta si tu api.js está en otra carpeta

export default function MonitorAtencion() {
  const router = useRouter()
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const faceMeshRef = useRef(null)
  const cameraRef = useRef(null)

  const [running, setRunning] = useState(false)
  const [score, setScore] = useState(0)
  const [frames, setFrames] = useState(0)
  const [libsReady, setLibsReady] = useState(false)

  // métricas para UI
  const [earVal, setEarVal] = useState(0)
  const [marVal, setMarVal] = useState(0)
  const [yawDeg, setYawDeg] = useState(0)

  // backend (opcional)
  const sessionIdRef = useRef(null)
  const sampleEveryN = 12

  // ---- cargar mediapipe por CDN (evita "no es un constructor") ----
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve()
      const s = document.createElement('script')
      s.src = src
      s.async = true
      s.onload = resolve
      s.onerror = () => reject(new Error(`No se pudo cargar ${src}`))
      document.head.appendChild(s)
    })
  }

  async function loadMediapipe() {
    if (typeof window === 'undefined') return
    if (window.FaceMesh && window.Camera && window.drawConnectors && window.drawLandmarks) {
      setLibsReady(true); return
    }
    await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js')
    await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js')
    await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js')
    setLibsReady(true)
  }

  useEffect(() => {
    loadMediapipe()
    return () => stopMonitor()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function startMonitor() {
    if (running) return
    if (!navigator.mediaDevices?.getUserMedia) {
      alert('Debes usar HTTPS o http://localhost para permitir cámara.')
      return
    }
    if (!libsReady) { alert('Cargando librerías…'); return }

    try {
      // crear sesión en backend (opcional)
      try {
        const { data } = await api.post('/api/attendance/start/')
        sessionIdRef.current = data?.id ?? null
      } catch { sessionIdRef.current = null }

      // instanciar FaceMesh desde window.*
      faceMeshRef.current = new window.FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      })
      faceMeshRef.current.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })
      faceMeshRef.current.onResults(onResults)

      // iniciar cámara
      cameraRef.current = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (faceMeshRef.current) {
            await faceMeshRef.current.send({ image: videoRef.current })
          }
        },
        width: 640, height: 480,
      })
      await cameraRef.current.start()

      setScore(0); setFrames(0)
      setRunning(true)
    } catch (e) {
      console.error(e)
      alert('No se pudo iniciar la cámara. Revisa permisos/HTTPS.')
    }
  }

  async function stopMonitor() {
    try { cameraRef.current?.stop() } catch {}
    cameraRef.current = null
    faceMeshRef.current = null

    if (sessionIdRef.current != null) {
      try {
        await api.post('/api/attendance/stop/', {
          id: sessionIdRef.current,
          average: Number((score * 100).toFixed(2)),
        })
      } catch (e) { console.warn('No se pudo cerrar sesión', e?.message) }
    }
    sessionIdRef.current = null
    setRunning(false)
  }

  function onResults(results) {
    const canvasEl = canvasRef.current
    const ctx = canvasEl.getContext('2d')
    canvasEl.width = results.image.width
    canvasEl.height = results.image.height

    ctx.save()
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height)
    ctx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height)

    const lm = results.multiFaceLandmarks?.[0]
    if (!lm) {
      accumulateScore(0.3) // sin cara → penaliza suave
      ctx.restore()
      return
    }

    const FM = window.FaceMesh
    window.drawConnectors(ctx, lm, FM.FACEMESH_TESSELATION)
    window.drawConnectors(ctx, lm, FM.FACEMESH_RIGHT_EYE)
    window.drawConnectors(ctx, lm, FM.FACEMESH_LEFT_EYE)
    window.drawConnectors(ctx, lm, FM.FACEMESH_LIPS)
    window.drawLandmarks(ctx, lm)
    ctx.restore()

    // ---- índices que usaremos ----
    const IDX = {
      L_EYE: [159, 145, 33, 133],
      R_EYE: [386, 374, 263, 362],
      LIPS_TOP: 13, LIPS_BOTTOM: 14, LIP_LEFT: 78, LIP_RIGHT: 308,
      EAR_L: 234, EAR_R: 454, NOSE: 1,
    }

    // (1) EAR — ojos
    const earL = eyeEAR(lm, IDX.L_EYE)
    const earR = eyeEAR(lm, IDX.R_EYE)
    const EAR = (earL + earR) / 2
    setEarVal(EAR)
    const eyesOpen01 = clamp(mapRange(EAR, 0.15, 0.28)) // <0.18 sugiere cierre

    // (2) MAR — boca
    const MAR = mouthMAR(lm, IDX.LIPS_TOP, IDX.LIPS_BOTTOM, IDX.LIP_LEFT, IDX.LIP_RIGHT)
    setMarVal(MAR)
    const mouthOpen01 = clamp(mapRange(MAR, 0.20, 0.70)) // >0.6–0.7 fatiga/bostezo

    // (3) Yaw — movimiento cabeza (izq/der) en grados aprox
    const yaw = yawDegrees(lm, IDX.EAR_L, IDX.EAR_R, IDX.NOSE) // ±~30°
    setYawDeg(yaw)
    const yawPenalty01 = clamp(mapRange(Math.abs(yaw), 10, 25)) // penaliza desde ~±15°
    const yawStable = 1 - yawPenalty01

    // score de atención (solo 3 señales)
    const attention =
      0.50 * eyesOpen01 +     // ojos pesan más
      0.20 * (1 - mouthOpen01) +
      0.30 * yawStable

    accumulateScore(attention)

    // enviar muestra cada N frames (opcional)
    if (sessionIdRef.current != null && frames % sampleEveryN === 0) {
      api.post('/api/attendance/samples/', {
        session: sessionIdRef.current,
        ear: Number(EAR.toFixed(4)),
        mar: Number(MAR.toFixed(4)),
        yaw: Number(yaw.toFixed(2)),
        score: Number((attention * 100).toFixed(2)),
      }).catch(() => {})
    }
  }

  // ---------- utilidades métricas ----------
  const dist2d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

  function eyeEAR(lm, [top, bottom, left, right]) {
    const v = dist2d(lm[top], lm[bottom])
    const h = dist2d(lm[left], lm[right])
    return v / Math.max(h, 1e-6)
  }

  function mouthMAR(lm, top, bottom, left, right) {
    const v = dist2d(lm[top], lm[bottom])
    const w = dist2d(lm[left], lm[right])
    return v / Math.max(w, 1e-6)
  }

  function yawDegrees(lm, earL, earR, noseIdx) {
    const L = lm[earL], R = lm[earR], N = lm[noseIdx]
    const centerX = (L.x + R.x) / 2
    const halfW = Math.max(Math.abs(R.x - L.x) / 2, 1e-6)
    const rel = (N.x - centerX) / halfW // -1..1
    return rel * 30 // escala empírica a ±30°
  }

  function mapRange(v, a, b) { return v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a) }
  const clamp = (n) => Math.max(0, Math.min(1, n))

  function accumulateScore(val) {
    setFrames(f => { const nf = f + 1; setScore(s => (s * f + val) / nf); return nf })
  }

  return (
    <div className="min-h-screen px-4 py-6 text-text">
      <h1 className="text-3xl font-heading mb-4">Monitoreo de Atención</h1>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="rounded-xl shadow w-[640px] h-[480px] bg-black"
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-[640px] h-[480px] pointer-events-none"
          />
        </div>

        <div className="flex-1 space-y-4">
          <div className="p-4 rounded-xl border">
            <div className="text-sm text-subtext">Atención (promedio sesión)</div>
            <div className="text-4xl font-bold">{(score * 100).toFixed(1)}%</div>
            <div className="text-xs text-subtext">frames: {frames}</div>
          </div>

          {/* Panel: solo 3 métricas */}
          <div className="grid grid-cols-3 gap-2 text-sm">
            <Metric label="EAR (ojos)" value={earVal} hint="↓ < 0.18" />
            <Metric label="MAR (boca)" value={marVal} hint="↑ > 0.6–0.7" />
            <Metric label="Yaw (°)" value={yawDeg} fixed={1} hint="±15°" />
          </div>

          <div className="flex gap-3">
            {!running ? (
              <button
                onClick={startMonitor}
                className="px-6 py-3 rounded-xl bg-secondary text-white font-medium hover:opacity-90 transition"
                disabled={!libsReady}
                title={!libsReady ? 'Cargando librerías…' : 'Iniciar'}
              >
                Iniciar monitoreo
              </button>
            ) : (
              <button
                onClick={stopMonitor}
                className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:opacity-90 transition"
              >
                Detener
              </button>
            )}

            <button
              onClick={() => router.push('/dashboard/estudiante')}
              className="px-6 py-3 rounded-xl border"
            >
              Volver
            </button>
          </div>

          {!libsReady && (
            <div className="text-xs text-yellow-400">Cargando librerías de MediaPipe…</div>
          )}
        </div>
      </div>
    </div>
  )
}

function Metric({ label, value, fixed = 3, hint }) {
  return (
    <div className="p-3 rounded-lg border">
      <div className="text-xs text-subtext">{label}</div>
      <div className="text-lg font-semibold">{Number(value).toFixed(fixed)}</div>
      {hint && <div className="text-[11px] text-subtext/70">ref: {hint}</div>}
    </div>
  )
}
