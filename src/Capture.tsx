import { useCallback, useEffect, useRef, useState } from 'react'
import { getCamera, snap, stopCamera } from './camera'
import { beep, shutter } from './sound'
import type { Layout } from './strip'

interface Props { layout: Layout; seconds: number; indexes: number[]; onDone: (shots: Map<number, HTMLCanvasElement>) => void; onCancel: () => void }

const friendly = (e: unknown) => {
  const name = (e as Error)?.name
  if (name === 'NotAllowedError') return 'The booth needs permission to use the camera. On the iPad, open Settings, find Safari (or this app), and allow Camera. Then try again.'
  if (name === 'NotReadableError') return 'Another app is using the camera. Close it, then try again.'
  return 'We could not start the camera. Please try again.'
}

export default function Capture({ layout, seconds, indexes, onDone, onCancel }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [count, setCount] = useState<number | null>(null)
  const [pos, setPos] = useState(0)
  const [flash, setFlash] = useState(0)
  const done = useRef(onDone); done.current = onDone

  const retry = useCallback(() => { stopCamera(); setError(''); setAttempt(a => a + 1) }, [])

  useEffect(() => {
    let live = true
    const shots = new Map<number, HTMLCanvasElement>()
    const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
    const onHide = () => { if (document.hidden) { live = false; setCount(null); setError('The booth was paused. Ready to go again?') } }
    document.addEventListener('visibilitychange', onHide)
    void (async () => {
      try {
        const stream = await getCamera(), v = video.current
        if (!live || !v) return
        v.srcObject = stream
        await v.play()
        for (let i = 0; i < 50 && !v.videoWidth; i++) await wait(100)
        await wait(700)
        for (let n = 0; n < indexes.length; n++) {
          if (!live) return
          setPos(n)
          for (let s = seconds; s > 0; s--) { if (!live) return; setCount(s); beep(s === 1); await wait(1000) }
          if (!live) return
          setCount(null)
          shots.set(indexes[n], snap(v, 1080, layout.id === 'polaroid' ? 1080 : 810))
          setFlash(f => f + 1); shutter()
          await wait(1100)
        }
        if (live) done.current(shots)
      } catch (e) { if (live) { setCount(null); setError(friendly(e)) } }
    })()
    return () => { live = false; document.removeEventListener('visibilitychange', onHide) }
  }, [attempt, indexes, layout, seconds])

  if (error) return (
    <section className="screen center"><div className="card narrow">
      <h2>Let's get the camera ready</h2><p>{error}</p>
      <div className="row"><button className="btn" onClick={onCancel}>Back</button><button className="btn primary" onClick={retry}>Try again</button></div>
    </div></section>
  )
  return (
    <section className="screen capture">
      <p className="progress" aria-live="polite">{indexes.length > 1 ? `${pos + 1} of ${indexes.length}` : 'One more time'}</p>
      <div className="finder" style={{ '--ar': layout.w / layout.h } as React.CSSProperties}>
        <video ref={video} playsInline muted autoPlay />
        {count !== null && <div className="count" key={`${pos}-${count}`}>{count}</div>}
        {flash > 0 && <div className="flash" key={flash} />}
      </div>
      <button className="btn quiet" onClick={onCancel}>Cancel</button>
    </section>
  )
}
