import { useEffect, useState } from 'react'
import { deleteAllPhotos, signedInEmail, signIn, signOut } from './cloud'
import { supabaseReady } from './config/supabase'
import { checkPin, hasPin, setPin, type Settings } from './settings'

export default function SettingsPanel({ value, onChange, onClose }: { value: Settings; onChange: (s: Settings) => void; onClose: () => void }) {
  const [open, setOpen] = useState(false)
  const [creating] = useState(!hasPin())
  const [pin, setPinText] = useState('')
  const [note, setNote] = useState('')
  const [who, setWho] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => { void signedInEmail().then(setWho).catch(() => {}) }, [])
  const set = (p: Partial<Settings>) => onChange({ ...value, ...p })
  const run = async (f: () => Promise<string>) => {
    setBusy(true); setNote('')
    try { setNote(await f()) } catch (e) { setNote((e as Error).message || 'Something went wrong') } finally { setBusy(false) }
  }

  if (!open) return (
    <section className="screen center"><form className="card narrow" onSubmit={async e => {
      e.preventDefault()
      if (!/^\d{4,8}$/.test(pin)) return setNote('Use 4 to 8 digits')
      if (creating) { await setPin(pin); setOpen(true); setNote('') }
      else if (await checkPin(pin)) { setOpen(true); setNote('') }
      else { setNote('That PIN is not right'); setPinText('') }
    }}>
      <h2>{creating ? 'Choose a host PIN' : 'Host PIN'}</h2>
      <input aria-label="PIN" type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={pin} onChange={e => setPinText(e.target.value)} />
      <p role="alert" className="note">{note}</p>
      <div className="row"><button type="button" className="btn" onClick={onClose}>Back</button><button className="btn primary">Continue</button></div>
    </form></section>
  )
  return (
    <section className="screen center"><div className="card settings">
      <h2>Booth settings</h2>
      <label>Booth name<input value={value.boothName} maxLength={40} onChange={e => set({ boothName: e.target.value })} /></label>
      <label>Event name, printed on each strip<input value={value.eventName} maxLength={50} onChange={e => set({ eventName: e.target.value })} /></label>
      <label>Year (blank = automatic)<input value={value.year} inputMode="numeric" maxLength={4} onChange={e => set({ year: e.target.value.replace(/\D/g, '') })} /></label>
      <label>Default timer<select value={value.timer} onChange={e => set({ timer: Number(e.target.value) })}>{[3, 5, 10].map(t => <option key={t} value={t}>{t} seconds</option>)}</select></label>
      <h3>Booth login</h3>
      {!supabaseReady ? <p>Supabase has not been connected yet.</p> : who ? (
        <div className="row"><p>Signed in as {who}</p><button className="btn" disabled={busy} onClick={() => run(async () => { await signOut(); setWho(null); return 'Signed out' })}>Sign out</button></div>
      ) : (
        <form onSubmit={e => { e.preventDefault(); void run(async () => { await signIn(email.trim(), password); setPassword(''); setWho(await signedInEmail()); return 'Signed in. QR codes are ready.' }) }}>
          <label>Email<input type="email" autoCapitalize="none" autoComplete="off" value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>Password<input type="password" autoComplete="off" value={password} onChange={e => setPassword(e.target.value)} /></label>
          <button className="btn" disabled={busy || !email || !password}>Sign in</button>
        </form>
      )}
      {who && <>
        <h3>Photos</h3>
        {confirming ? <div className="row"><p>Permanently delete every photo? QR codes will stop working.</p>
          <button className="btn" onClick={() => setConfirming(false)}>Keep them</button>
          <button className="btn danger" disabled={busy} onClick={() => run(async () => { const n = await deleteAllPhotos(); setConfirming(false); return `${n} photo${n === 1 ? '' : 's'} deleted` })}>{busy ? 'Deleting…' : 'Yes, delete all'}</button></div>
          : <button className="btn danger" onClick={() => setConfirming(true)}>Delete all event photos</button>}
      </>}
      <p role="status" className="note">{note}</p>
      <button className="btn primary" onClick={onClose}>Done</button>
    </div></section>
  )
}
