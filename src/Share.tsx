import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { makeGuestLink, uploadStrip } from './cloud'
import { supabaseReady } from './config/supabase'
import { exportJpeg } from './strip'

export default function Share({ strip, preview, onBack, onDone }: { strip: HTMLCanvasElement; preview: React.ReactNode; onBack: () => void; onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'ready' | 'failed'>('idle')
  const [note, setNote] = useState('')
  const name = useRef(`${crypto.randomUUID()}.jpg`), uploaded = useRef(false), alive = useRef(true)
  const qr = useRef<HTMLCanvasElement>(null)
  const [link, setLink] = useState('')

  // The file is ready before any tap, which Safari's share sheet requires.
  useEffect(() => {
    let u = ''
    alive.current = true
    exportJpeg(strip).then(b => {
      if (!alive.current) return
      u = URL.createObjectURL(b); setUrl(u); setFile(new File([b], 'photobooth.jpg', { type: 'image/jpeg' }))
    }).catch(() => setNote('We could not prepare the image. Go back and try again.'))
    return () => { alive.current = false; if (u) URL.revokeObjectURL(u) }
  }, [strip])

  useEffect(() => {
    if (link && qr.current) void QRCode.toCanvas(qr.current, link, { errorCorrectionLevel: 'L', margin: 4, scale: 10, color: { dark: '#000000', light: '#ffffff' } })
  }, [link])

  const getQr = async () => {
    if (!file) return
    setState('busy'); setNote('')
    try {
      if (!uploaded.current) { await uploadStrip(name.current, file); uploaded.current = true }
      const l = await makeGuestLink(name.current)
      if (alive.current) { setLink(l); setState('ready') }
    } catch (e) {
      if (!alive.current) return
      setState('failed')
      const m = (e as Error).message ?? ''
      setNote(!navigator.onLine || /fetch|network|load failed/i.test(m) ? 'No internet connection. Your strip is safe, so try again in a moment.' : `${m || 'The upload did not work'}. Your strip is safe.`)
    }
  }
  const share = async () => {
    if (!file) return
    try { await navigator.share({ files: [file] }) } catch (e) { if ((e as Error).name !== 'AbortError') setNote('Sharing did not open. Try Save instead.') }
  }
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))

  return (
    <section className="screen split">
      <div className="stage">{preview}</div>
      <div className="card side">
        <h2>Take it home</h2>
        {state === 'ready' ? <div className="qr"><canvas ref={qr} aria-label="QR code for your photo" role="img" />
          <p><strong>Scan with your phone's camera.</strong><br />Then press and hold the photo to save it.</p></div>
          : <button className="btn primary big" disabled={!file || !supabaseReady || state === 'busy'} onClick={getQr}>
            {state === 'busy' ? 'Making your QR code…' : state === 'failed' ? 'Try the QR code again' : 'Get my QR code'}</button>}
        {!supabaseReady && <p className="fine">QR codes are not connected yet.</p>}
        <p role="alert" className="note">{note}</p>
        <div className="row">
          {canShare && <button className="btn" onClick={share}>Share</button>}
          {url && <a className="btn" href={url} download="photobooth.jpg">Save</a>}
        </div>
        <div className="row end"><button className="btn quiet" onClick={onBack}>Back</button><button className="btn" onClick={onDone}>Start over</button></div>
      </div>
    </section>
  )
}
