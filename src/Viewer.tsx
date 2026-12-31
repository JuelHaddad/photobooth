import { useState } from 'react'
import { BUCKET, SUPABASE_URL } from './config/supabase'

/** The page a guest's phone opens from the QR code. Only ever loads from our own bucket. */
export default function Viewer() {
  const [state, setState] = useState<'loading' | 'ok' | 'gone'>('loading')
  const m = location.hash.match(/^#p\/([\w-]+\.jpg)\/([\w.-]+)$/)
  const src = m && SUPABASE_URL ? `${SUPABASE_URL}/storage/v1/object/sign/${BUCKET}/${m[1]}?token=${m[2]}` : ''
  if (!src || state === 'gone') return (
    <main className="viewer"><h1>This photo isn't available</h1><p>Links last 7 days, and the host can remove photos sooner. If your signal is weak, try opening the link again.</p></main>
  )
  return (
    <main className="viewer">
      <h1>Your photo is here</h1>
      <p><strong>Press and hold</strong> the photo, then choose <strong>Save to Photos</strong> or <strong>Download image</strong>.</p>
      {state === 'loading' && <p role="status">Loading…</p>}
      <img src={src} alt="Your photo strip" onLoad={() => setState('ok')} onError={() => setState('gone')} />
      <a className="btn primary" href={`${src}&download=photobooth.jpg`}>Download</a>
      <p className="fine">This link expires after 7 days.</p>
    </main>
  )
}
