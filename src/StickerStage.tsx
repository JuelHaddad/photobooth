import { useEffect, useRef } from 'react'
import type { Sticker } from './stickers'

interface Props {
  canvas: HTMLCanvasElement; stickers: Sticker[]; selected: number | null; editable: boolean
  onSelect: (key: number | null) => void
  onLive: (s: Sticker[]) => void
  onCommit: (before: Sticker[]) => void
  onDelete: () => void
}
type Pt = { x: number; y: number }

export default function StickerStage({ canvas, stickers, selected, editable, onSelect, onLive, onCommit, onDelete }: Props) {
  const box = useRef<HTMLDivElement>(null), slot = useRef<HTMLDivElement>(null)
  const pts = useRef(new Map<number, Pt>())
  const g = useRef<{ before: Sticker[]; key: number; from: Sticker; pts: Pt[]; handle: boolean; moved: boolean } | null>(null)
  const W = canvas.width, H = canvas.height
  useEffect(() => { slot.current?.replaceChildren(canvas) }, [canvas])

  const at = (e: React.PointerEvent): Pt => {
    const r = box.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }
  }
  /** Re-anchors whenever a finger lands or lifts, so nothing jumps. */
  const anchor = (key: number, handle = false) => {
    const from = stickers.find(s => s.key === key)
    if (from) g.current = { before: g.current?.before ?? stickers, key, from, pts: [...pts.current.values()], handle, moved: g.current?.moved ?? false }
  }
  const down = (e: React.PointerEvent, handle = false) => {
    if (!editable || pts.current.size >= 2) return
    e.stopPropagation(); box.current!.setPointerCapture(e.pointerId)
    const p = at(e); pts.current.set(e.pointerId, p)
    if (g.current) return anchor(g.current.key)
    if (handle && selected !== null) return anchor(selected, true)
    const reach = 30 * W / box.current!.getBoundingClientRect().width
    const hit = [...stickers].reverse().find(s => Math.hypot(s.x - p.x, s.y - p.y) < Math.max(s.size * 0.5, reach))
    onSelect(hit?.key ?? null)
    if (hit) anchor(hit.key)
  }
  const move = (e: React.PointerEvent) => {
    if (!pts.current.has(e.pointerId)) return
    pts.current.set(e.pointerId, at(e))
    const s = g.current; if (!s) return
    const now = [...pts.current.values()], f = s.from
    let { x, y, size, rot } = f
    // Two fingers pinch about their midpoint; the corner handle turns about the sticker's centre.
    const pair = s.handle ? [[f, s.pts[0]], [f, now[0]]] : s.pts.length === 2 && now.length === 2 ? [s.pts, now] : null
    if (pair) {
      const [[a, b], [c, d]] = pair
      size = f.size * Math.hypot(d.x - c.x, d.y - c.y) / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))
      rot = f.rot + Math.atan2(d.y - c.y, d.x - c.x) - Math.atan2(b.y - a.y, b.x - a.x)
      x += (c.x + d.x - a.x - b.x) / 2 * (s.handle ? 0 : 1); y += (c.y + d.y - a.y - b.y) / 2 * (s.handle ? 0 : 1)
    } else { x += now[0].x - s.pts[0].x; y += now[0].y - s.pts[0].y }
    s.moved = true
    const next = { ...f, x: Math.min(W, Math.max(0, x)), y: Math.min(H, Math.max(0, y)), size: Math.min(W * 0.95, Math.max(W * 0.08, size)), rot }
    onLive(stickers.map(q => q.key === s.key ? next : q))
  }
  const up = (e: React.PointerEvent) => {
    if (!pts.current.delete(e.pointerId)) return
    const s = g.current; if (!s) return
    if (pts.current.size) return anchor(s.key)
    g.current = null
    if (s.moved) onCommit(s.before)
  }
  const sel = editable ? stickers.find(s => s.key === selected) : undefined
  return (
    <div className="strip"><div ref={box} className="fit" style={{ '--ar': W / H } as React.CSSProperties}
      onPointerDown={e => down(e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div ref={slot} className="slot" role="img" aria-label="Your photo strip" />
      {sel && <div className="picked" style={{ left: `${sel.x / W * 100}%`, top: `${sel.y / H * 100}%`, width: `${sel.size / W * 100}%`, transform: `translate(-50%,-50%) rotate(${sel.rot}rad)` }}>
        <button className="grip del" aria-label="Delete sticker" onPointerDown={e => e.stopPropagation()} onClick={onDelete}><i>×</i></button>
        <span className="grip turn" aria-hidden onPointerDown={e => down(e, true)}><i>⤡</i></span>
      </div>}
    </div></div>
  )
}
