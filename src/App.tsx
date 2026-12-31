import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Background from './Background'
import Capture from './Capture'
import SettingsPanel from './SettingsPanel'
import Share from './Share'
import StickerStage from './StickerStage'
import { modes } from './config/modes'
import { displayYear, loadSettings, saveSettings } from './settings'
import { unlockAudio } from './sound'
import { compose, loadStickers, stickerName, stickerUrl, type Sticker } from './stickers'
import { drawYear, yearFont } from './yearArt'
import { applyLook, drawStrip, layouts, looks, stripFonts, stripSize, trims, type Layout, type LookId, type TrimId } from './strip'

type Screen = 'welcome' | 'setup' | 'capture' | 'review' | 'decorate' | 'share' | 'settings'
const IDLE = 90, WARN = 15
const mode = modes[0]
const tabs = ['Frame', 'Sparkle', 'Stickers', 'Look'] as const

/** Copies the photo so one source canvas can be shown in several places. */
function Thumb({ photo, look }: { photo: HTMLCanvasElement; look: LookId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!; c.width = photo.width / 2; c.height = photo.height / 2
    c.getContext('2d')!.drawImage(applyLook(photo, look), 0, 0, c.width, c.height)
  }, [photo, look])
  return <canvas ref={ref} />
}

function YearArt({ year }: { year: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let live = true
    void document.fonts.load(yearFont, year).catch(() => {}).then(() => {
      const c = ref.current
      if (live && c) { c.width = 1100; c.height = 380; drawYear(c.getContext('2d')!, year, 550, 190, 250, mode.designs[0].year) }
    })
    return () => { live = false }
  }, [year])
  return <canvas ref={ref} width={1100} height={380} className="year" role="img" aria-label={year} />
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [settings, setSettings] = useState(loadSettings)
  const [layout, setLayout] = useState<Layout>(layouts[0])
  const [timer, setTimer] = useState(settings.timer)
  const [look, setLook] = useState<LookId>('normal')
  const [design, setDesign] = useState(mode.designs[0])
  const [showGreeting, setShowGreeting] = useState(true)
  const [message, setMessage] = useState('')
  const [photos, setPhotos] = useState<HTMLCanvasElement[]>([])
  // `layout` is what gets photographed; `format` is how the finished strip is arranged.
  const [format, setFormat] = useState<Layout>(layouts[0])
  const [first, setFirst] = useState(0)
  const [shotLayout, setShotLayout] = useState('')
  const [tab, setTab] = useState<(typeof tabs)[number]>('Frame')
  const [trim, setTrim] = useState<TrimId>('none')
  const [stickers, setStickers] = useState<Sticker[]>([])
  const [past, setPast] = useState<Sticker[][]>([])
  const [future, setFuture] = useState<Sticker[][]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const nextKey = useRef(1)
  const [indexes, setIndexes] = useState<number[]>([])
  const [fontsReady, setFontsReady] = useState(false)
  const [left, setLeft] = useState(IDLE)
  const touched = useRef(Date.now())
  const press = useRef(0)
  const year = displayYear(settings)

  const clearStickers = useCallback(() => { setStickers([]); setPast([]); setFuture([]); setPicked(null) }, [])
  const reset = useCallback(() => {
    clearStickers(); setTrim('none'); setTab('Frame'); setShotLayout(''); setFormat(layouts[0]); setFirst(0); setPhotos([]); setMessage(''); setShowGreeting(true); setLook('normal'); setDesign(mode.designs[0]); setLayout(layouts[0]); setTimer(settings.timer); setScreen('welcome')
  }, [settings.timer, clearStickers])

  useEffect(() => { void Promise.allSettled([...stripFonts.map(f => document.fonts.load(f, 'Happy 2027')), loadStickers(mode.stickers)]).then(() => setFontsReady(true)) }, [])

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

  const showStrip = (screen === 'decorate' || screen === 'share') && fontsReady && photos.length > 0
  const base = useMemo(() => showStrip ? drawStrip([...photos.slice(first), ...photos.slice(0, first)], { trim, layout: format, look, design, showGreeting, greeting: mode.greeting, year, message, eventName: settings.eventName }) : null,
  [showStrip, showGreeting, trim, photos, first, format, look, design, year, message, settings.eventName])

  // One canvas is both the live preview and the export.
  const strip = useMemo(() => {
    if (!base) return null
    const c = document.createElement('canvas'); c.width = base.width; c.height = base.height
    return c
  }, [base])
  useLayoutEffect(() => { if (strip && base) compose(strip, base, stickers) }, [strip, base, stickers])

  const commit = (before: Sticker[]) => { setPast(p => [...p, before].slice(-50)); setFuture([]) }
  const change = (next: Sticker[]) => { commit(stickers); setStickers(next) }
  const addSticker = (id: string) => {
    const n = stickers.length, w = strip?.width ?? 1200, row = n % (format.count / format.cols)
    const [fx, fy] = [[0.24, 0.24], [0.76, 0.76], [0.76, 0.24], [0.24, 0.76], [0.5, 0.5]][n % 5]
    const key = nextKey.current++
    change([...stickers, { key, id, x: w * fx, y: format.pad + row * (format.h + format.gap) + format.h * fy, size: w * 0.26, rot: 0 }])
    setPicked(key)
  }
  const changeFormat = (next: Layout) => {
    const a = stripSize(format), b = stripSize(next)
    setStickers(all => all.map(s => ({ ...s, x: s.x * b.W / a.W, y: s.y * b.H / a.H, size: s.size * next.w / format.w })))
    setPast([]); setFuture([]); setPicked(null); setFirst(0); setFormat(next)
  }
  const undo = () => { const b = past.at(-1); if (b) { setFuture(f => [stickers, ...f]); setPast(p => p.slice(0, -1)); setStickers(b); setPicked(null) } }
  const redo = () => { const b = future[0]; if (b) { setPast(p => [...p, stickers]); setFuture(f => f.slice(1)); setStickers(b); setPicked(null) } }
  const removePicked = () => { change(stickers.filter(s => s.key !== picked)); setPicked(null) }

  const shoot = (which: number[]) => { unlockAudio(); setIndexes(which); setScreen('capture') }
  const all = () => shoot(Array.from({ length: layout.count }, (_, i) => i))
  const hold = {
    onPointerDown: () => { press.current = window.setTimeout(() => setScreen('settings'), 1200) },
    onPointerUp: () => clearTimeout(press.current), onPointerLeave: () => clearTimeout(press.current), onPointerCancel: () => clearTimeout(press.current),
  }
  const canReview = photos.length > 0 && shotLayout === layout.id
  const back = () => {
    if (screen === 'share') setScreen('decorate')
    else if (screen === 'decorate') setScreen('review')
    else if (screen === 'review') setScreen('setup')
    else if (screen === 'capture') setScreen(canReview ? 'review' : 'setup')
    else reset()
  }
  const preview = strip && <StickerStage canvas={strip} stickers={stickers} selected={picked} editable={screen === 'decorate'}
    onSelect={k => { setPicked(k); if (k !== null) setTab('Stickers') }} onLive={setStickers} onCommit={commit} onDelete={removePicked} />

  return (
    <div className="app">
      <Background mode={mode} paused={screen === 'capture'} />
      {screen === 'welcome' && <section className="screen welcome">
        <h1 className="logo" {...hold}>{settings.boothName}</h1>
        <p className="greeting">{mode.greeting}</p><YearArt year={year} />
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
        <div className="row end">{canReview && <button className="btn" onClick={() => setScreen('review')}>Keep my photos</button>}<button className="btn primary" onClick={all}>Take photos</button></div>
      </div></section>}

      {screen === 'capture' && <Capture layout={layout} seconds={timer} indexes={indexes}
        onDone={shots => { if (indexes.length === layout.count) { if (format.id !== layout.id) clearStickers(); setFormat(layout); setFirst(0) } setShotLayout(layout.id); setPhotos(old => Array.from({ length: layout.count }, (_, i) => shots.get(i) ?? old[i])); setScreen('review') }} />}

      {screen === 'review' && <section className="screen center"><div className="card review">
        <h2>How do they look?</h2><p>Tap a photo to take it again.</p>
        <div className={`shots n${layout.count}`}>{photos.map((p, i) => <button key={i} aria-label={`Retake photo ${i + 1}`} onClick={() => shoot([i])}><Thumb photo={p} look={look} /><span>Retake</span></button>)}</div>
        <div className="row end"><button className="btn" onClick={all}>Retake all</button><button className="btn primary" onClick={() => setScreen('decorate')}>Love them</button></div>
      </div></section>}

      {screen === 'decorate' && <section className="screen split">
        <div className="stage">{preview}</div>
        <div className="card side edit">
          <h2>Make it yours</h2>
          <div className="tabs">{tabs.map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
          {tab === 'Frame' && <><label>Names or a message<input value={message} maxLength={40} enterKeyHint="done" autoComplete="off" onChange={e => setMessage(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} /></label>
            <div className="chips"><button className="chip" aria-pressed={showGreeting} onClick={() => setShowGreeting(true)}>{mode.greeting} {year}</button>
              <button className="chip" aria-pressed={!showGreeting} onClick={() => setShowGreeting(false)}>Just my text</button></div>
            <h3>Format</h3>
            <div className="layouts small">{layouts.map(l => <button key={l.id} className="layout" aria-pressed={l.id === format.id} disabled={l.count > photos.length} onClick={() => changeFormat(l)}>
              <span className={`mini ${l.id}`} aria-hidden>{Array.from({ length: l.count }, (_, i) => <i key={i} />)}</span>{l.count > photos.length ? `Needs ${l.count} photos` : l.name}</button>)}</div>
            {photos.length > format.count && <button className="btn" onClick={() => setFirst(f => (f + 1) % photos.length)}>{format.count === 1 ? 'Use a different photo' : 'Change which photos are used'}</button>}
            <h3>Colour</h3>
            <div className="chips">{mode.designs.map(d => <button key={d.id} className="chip" aria-pressed={design.id === d.id} onClick={() => setDesign(d)}>
            <i className="swatch" style={{ background: d.background.length > 1 ? `linear-gradient(${d.background.join(',')})` : d.background[0], borderColor: d.accent }} />{d.name}</button>)}</div></>}
          {tab === 'Sparkle' && <><p>Bedazzle the edges of your photos.</p>
            <div className="chips">{trims.map(t => <button key={t.id} className="chip" aria-pressed={trim === t.id} onClick={() => setTrim(t.id)}>{t.name}</button>)}</div></>}
          {tab === 'Stickers' && <><p>Tap to add. Drag to move, pinch to resize and turn.</p>
            <div className="picker">{mode.stickers.map(id => <button key={id} aria-label={stickerName(id)} disabled={stickers.length >= 30} onClick={() => addSticker(id)}><img src={stickerUrl(id)} alt="" draggable={false} /></button>)}</div>
            <div className="chips tools">
              <button className="chip" disabled={!past.length} onClick={undo}>Undo</button><button className="chip" disabled={!future.length} onClick={redo}>Redo</button>
              <button className="chip" disabled={picked === null} onClick={() => { const s = stickers.find(q => q.key === picked); if (s) change([...stickers.filter(q => q !== s), s]) }}>To front</button>
              <button className="chip" disabled={picked === null} onClick={removePicked}>Delete</button></div></>}
          {tab === 'Look' && <div className="chips">{looks.map(l => <button key={l.id} className="chip" aria-pressed={look === l.id} onClick={() => setLook(l.id)}>{l.name}</button>)}</div>}
          <div className="row end"><button className="btn primary" disabled={!strip} onClick={() => { setPicked(null); setScreen('share') }}>Finish</button></div>
        </div>
      </section>}

      {screen === 'share' && strip && <Share strip={strip} preview={preview} onDone={reset} />}
      {screen === 'settings' && <SettingsPanel value={settings} onClose={reset} onChange={s => { setSettings(s); saveSettings(s) }} />}

      {screen !== 'welcome' && <button className="btn back" onClick={back}><span aria-hidden>‹</span>Back</button>}

      {left <= WARN && screen !== 'welcome' && screen !== 'capture' && <div className="overlay" role="alertdialog" aria-label="Are you still there?">
        <div className="card narrow"><h2>Still there?</h2><p>Your photos will be cleared in {left} seconds.</p>
          <button className="btn primary" onClick={() => { touched.current = Date.now(); setLeft(IDLE) }}>I'm still here</button></div></div>}
    </div>
  )
}
