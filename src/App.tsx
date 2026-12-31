import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Background from './Background'
import Capture from './Capture'
import SettingsPanel from './SettingsPanel'
import Share from './Share'
import { modes } from './config/modes'
import { displayYear, loadSettings, saveSettings } from './settings'
import { unlockAudio } from './sound'
import { applyLook, drawStrip, layouts, looks, stripFonts, type Layout, type LookId } from './strip'

type Screen = 'welcome' | 'setup' | 'capture' | 'review' | 'decorate' | 'share' | 'settings'
const IDLE = 90, WARN = 15
const mode = modes[0]

function CanvasView({ canvas, label, className }: { canvas: HTMLCanvasElement | null; label: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => { if (canvas) host.current?.replaceChildren(canvas) }, [canvas])
  return <div ref={host} className={className} role="img" aria-label={label} />
}
/** Copies the photo so one source canvas can be shown in several places. */
function Thumb({ photo, look }: { photo: HTMLCanvasElement; look: LookId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!; c.width = photo.width / 2; c.height = photo.height / 2
    c.getContext('2d')!.drawImage(applyLook(photo, look), 0, 0, c.width, c.height)
  }, [photo, look])
  return <canvas ref={ref} />
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [settings, setSettings] = useState(loadSettings)
  const [layout, setLayout] = useState<Layout>(layouts[0])
  const [timer, setTimer] = useState(settings.timer)
  const [look, setLook] = useState<LookId>('normal')
  const [design, setDesign] = useState(mode.designs[0])
  const [message, setMessage] = useState('')
  const [photos, setPhotos] = useState<HTMLCanvasElement[]>([])
  const [indexes, setIndexes] = useState<number[]>([])
  const [fontsReady, setFontsReady] = useState(false)
  const [left, setLeft] = useState(IDLE)
  const touched = useRef(Date.now())
  const press = useRef(0)
  const year = displayYear(settings)

  const reset = useCallback(() => {
    setPhotos([]); setMessage(''); setLook('normal'); setDesign(mode.designs[0]); setLayout(layouts[0]); setTimer(settings.timer); setScreen('welcome')
  }, [settings.timer])

  useEffect(() => { void Promise.allSettled(stripFonts.map(f => document.fonts.load(f, 'Happy 2027'))).then(() => setFontsReady(true)) }, [])

  useEffect(() => {
    const stop = (e: Event) => e.preventDefault()
    const touch = () => { touched.current = Date.now(); unlockAudio() }
    document.addEventListener('gesturestart', stop); document.addEventListener('contextmenu', stop)
    addEventListener('pointerdown', touch); addEventListener('click', unlockAudio); addEventListener('keydown', touch)
    let lock: { release(): Promise<void> } | null = null
    const wake = async () => { if (!document.hidden) try { lock = await navigator.wakeLock?.request('screen') } catch { /* not supported */ } }
    void wake(); document.addEventListener('visibilitychange', wake)
    return () => {
      document.removeEventListener('gesturestart', stop); document.removeEventListener('contextmenu', stop)
      removeEventListener('pointerdown', touch); removeEventListener('click', unlockAudio); removeEventListener('keydown', touch)
      document.removeEventListener('visibilitychange', wake); void lock?.release()
    }
  }, [])

  useEffect(() => {
    touched.current = Date.now(); setLeft(IDLE)
    if (screen === 'welcome' || screen === 'capture') return
    const t = setInterval(() => {
      const s = Math.ceil(IDLE - (Date.now() - touched.current) / 1000)
      if (s <= 0) reset(); else setLeft(s)
    }, 500)
    return () => clearInterval(t)
  }, [screen, reset])

  const strip = useMemo(() => (screen === 'decorate' || screen === 'share') && fontsReady && photos.length
    ? drawStrip(photos, { layout, look, design, greeting: mode.greeting, year, message, eventName: settings.eventName }) : null,
  [screen, fontsReady, photos, layout, look, design, year, message, settings.eventName])

  const shoot = (which: number[]) => { unlockAudio(); setIndexes(which); setScreen('capture') }
  const all = () => shoot(Array.from({ length: layout.count }, (_, i) => i))
  const hold = {
    onPointerDown: () => { press.current = window.setTimeout(() => setScreen('settings'), 1200) },
    onPointerUp: () => clearTimeout(press.current), onPointerLeave: () => clearTimeout(press.current), onPointerCancel: () => clearTimeout(press.current),
  }
  const preview = <CanvasView canvas={strip} label="Your photo strip" className="strip" />

  return (
    <div className="app">
      <Background mode={mode} paused={screen === 'capture'} />
      {screen === 'welcome' && <section className="screen welcome">
        <h1 className="logo" {...hold}>{settings.boothName}</h1>
        <p className="greeting">{mode.greeting}</p><p className="year">{year}</p>
        <button className="btn primary start" onClick={() => { setTimer(settings.timer); setScreen('setup') }}>Start</button>
      </section>}

      {screen === 'setup' && <section className="screen center"><div className="card setup">
        <h2>Choose your strip</h2>
        <div className="layouts">{layouts.map(l => <button key={l.id} className="layout" aria-pressed={l.id === layout.id} onClick={() => setLayout(l)}>
          <span className={`mini ${l.id}`} aria-hidden>{Array.from({ length: l.count }, (_, i) => <i key={i} />)}</span>{l.name}</button>)}</div>
        <h3>Look</h3>
        <div className="chips">{looks.slice(0, 2).map(l => <button key={l.id} className="chip" aria-pressed={look === l.id} onClick={() => setLook(l.id)}>{l.name}</button>)}</div>
        <h3>Countdown</h3>
        <div className="chips">{[3, 5, 10].map(t => <button key={t} className="chip" aria-pressed={timer === t} onClick={() => setTimer(t)}>{t} seconds</button>)}</div>
        <div className="row end"><button className="btn quiet" onClick={reset}>Back</button><button className="btn primary" onClick={all}>Take photos</button></div>
      </div></section>}

      {screen === 'capture' && <Capture layout={layout} seconds={timer} indexes={indexes}
        onCancel={() => setScreen(photos.length ? 'review' : 'setup')}
        onDone={shots => { setPhotos(old => Array.from({ length: layout.count }, (_, i) => shots.get(i) ?? old[i])); setScreen('review') }} />}

      {screen === 'review' && <section className="screen center"><div className="card review">
        <h2>How do they look?</h2><p>Tap a photo to take it again.</p>
        <div className={`shots n${layout.count}`}>{photos.map((p, i) => <button key={i} aria-label={`Retake photo ${i + 1}`} onClick={() => shoot([i])}><Thumb photo={p} look={look} /><span>Retake</span></button>)}</div>
        <div className="row end"><button className="btn" onClick={all}>Retake all</button><button className="btn primary" onClick={() => setScreen('decorate')}>Love them</button></div>
      </div></section>}

      {screen === 'decorate' && <section className="screen split">
        <div className="stage">{preview}</div>
        <div className="card side">
          <h2>Make it yours</h2>
          <h3>Frame</h3>
          <div className="chips">{mode.designs.map(d => <button key={d.id} className="chip" aria-pressed={design.id === d.id} onClick={() => setDesign(d)}>
            <i className="swatch" style={{ background: d.background.length > 1 ? `linear-gradient(${d.background.join(',')})` : d.background[0], borderColor: d.accent }} />{d.name}</button>)}</div>
          <h3>Look</h3>
          <div className="chips">{looks.map(l => <button key={l.id} className="chip" aria-pressed={look === l.id} onClick={() => setLook(l.id)}>{l.name}</button>)}</div>
          <label>Names or a message<input value={message} maxLength={40} enterKeyHint="done" autoComplete="off" onChange={e => setMessage(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} /></label>
          <div className="row end"><button className="btn quiet" onClick={() => setScreen('review')}>Back</button><button className="btn primary" disabled={!strip} onClick={() => setScreen('share')}>Finish</button></div>
        </div>
      </section>}

      {screen === 'share' && strip && <Share strip={strip} preview={preview} onBack={() => setScreen('decorate')} onDone={reset} />}
      {screen === 'settings' && <SettingsPanel value={settings} onClose={reset} onChange={s => { setSettings(s); saveSettings(s) }} />}

      {left <= WARN && screen !== 'welcome' && screen !== 'capture' && <div className="overlay" role="alertdialog" aria-label="Are you still there?">
        <div className="card narrow"><h2>Still there?</h2><p>Your photos will be cleared in {left} seconds.</p>
          <button className="btn primary" onClick={() => { touched.current = Date.now(); setLeft(IDLE) }}>I'm still here</button></div></div>}
    </div>
  )
}
