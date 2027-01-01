import type { StripDesign } from './config/modes'
import { drawYear, yearFont } from './yearArt'

export type LayoutId = 'strip4' | 'strip3' | 'grid' | 'polaroid'
export interface Layout { id: LayoutId; name: string; count: number; cols: number; w: number; h: number; pad: number; gap: number; footer: number }
export const layouts: Layout[] = [
  { id: 'strip4', name: 'Classic strip', count: 4, cols: 1, w: 1080, h: 810, pad: 60, gap: 36, footer: 600 },
  { id: 'strip3', name: 'Three photos', count: 3, cols: 1, w: 1080, h: 810, pad: 60, gap: 36, footer: 600 },
  { id: 'grid', name: 'Two by two', count: 4, cols: 2, w: 880, h: 660, pad: 64, gap: 36, footer: 780 },
  { id: 'polaroid', name: 'Polaroid', count: 1, cols: 1, w: 1080, h: 1080, pad: 70, gap: 0, footer: 600 },
]

export function stripSize(L: Layout) {
  const rows = Math.ceil(L.count / L.cols), photosEnd = L.pad + rows * L.h + (rows - 1) * L.gap
  return { W: L.pad * 2 + L.cols * L.w + (L.cols - 1) * L.gap, H: photosEnd + L.footer, photosEnd }
}

export type LookId = 'normal' | 'bw' | 'sepia' | 'vintage' | 'glow'
export const looks: { id: LookId; name: string }[] = [
  { id: 'normal', name: 'Normal' }, { id: 'vintage', name: 'Vintage film' }, { id: 'bw', name: 'Black & white' },
  { id: 'sepia', name: 'Sepia' }, { id: 'glow', name: 'Soft glow' },
]

export type TrimId = 'none' | 'gems' | 'pearls' | 'stars' | 'glitter'
export const trims: { id: TrimId; name: string }[] = [
  { id: 'none', name: 'None' }, { id: 'gems', name: 'Gems' }, { id: 'pearls', name: 'Pearls' }, { id: 'stars', name: 'Gold stars' }, { id: 'glitter', name: 'Glitter' },
]

function make(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 } }

const cache = new WeakMap<HTMLCanvasElement, { look: LookId; out: HTMLCanvasElement }>()

/** Pixel-based filters: Safari has no reliable ctx.filter. */
export function applyLook(src: HTMLCanvasElement, look: LookId): HTMLCanvasElement {
  if (look === 'normal') return src
  const hit = cache.get(src)
  if (hit?.look === look) return hit.out
  const w = src.width, h = src.height, out = make(w, h), g = out.getContext('2d', { willReadFrequently: true })!
  g.drawImage(src, 0, 0)
  if (look === 'glow') {
    const small = make(w >> 4, h >> 4), sg = small.getContext('2d')!
    sg.drawImage(src, 0, 0, small.width, small.height)
    g.imageSmoothingQuality = 'high'
    g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.38
    g.drawImage(small, 0, 0, w, h)
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.25; g.fillStyle = '#ffd9b0'; g.fillRect(0, 0, w, h)
  } else {
    const img = g.getImageData(0, 0, w, h), d = img.data, rand = rng(4242)
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gr = d[i + 1], b = d[i + 2], l = 0.299 * r + 0.587 * gr + 0.114 * b
      if (look === 'bw') { d[i] = d[i + 1] = d[i + 2] = (l - 128) * 1.12 + 132 }
      else if (look === 'sepia') { d[i] = l * 1.07 + 22; d[i + 1] = l * 0.93 + 10; d[i + 2] = l * 0.72 }
      else {
        const n = (rand() - 0.5) * 30, mix = 0.28
        d[i] = (r * (1 - mix) + l * mix) * 0.86 + 36 + n
        d[i + 1] = (gr * (1 - mix) + l * mix) * 0.82 + 28 + n
        d[i + 2] = (b * (1 - mix) + l * mix) * 0.70 + 32 + n
      }
    }
    g.putImageData(img, 0, 0)
    if (look === 'vintage') {
      const v = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2)
      v.addColorStop(0, 'rgba(30,15,0,0)'); v.addColorStop(1, 'rgba(30,15,0,.5)')
      g.fillStyle = v; g.fillRect(0, 0, w, h)
      const leak = g.createRadialGradient(w, h * 0.15, 0, w, h * 0.15, w * 0.55)
      leak.addColorStop(0, 'rgba(255,120,40,.5)'); leak.addColorStop(1, 'rgba(255,90,30,0)')
      g.globalCompositeOperation = 'screen'; g.fillStyle = leak; g.fillRect(0, 0, w, h)
    }
  }
  cache.set(src, { look, out })
  return out
}

function bead(trim: TrimId, color: string) {
  const c = make(64, 64), g = c.getContext('2d')!
  g.translate(32, 32); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = color
  if (trim === 'stars') {
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) }
    g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#a87b26'; g.lineWidth = 2; g.stroke()
    return c
  }
  g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); g.shadowColor = 'transparent'
  if (trim === 'pearls') {
    const s = g.createRadialGradient(-8, -9, 1, 0, 0, 25)
    s.addColorStop(0, '#ffffff'); s.addColorStop(0.45, '#f6eee2'); s.addColorStop(1, '#bcae9f')
    g.fillStyle = s; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill()
  } else {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, b = a + Math.PI / 4
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.42)' : 'rgba(0,0,0,.16)'
      g.beginPath(); g.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); g.lineTo(Math.cos(a) * 25, Math.sin(a) * 25); g.lineTo(Math.cos(b) * 25, Math.sin(b) * 25); g.lineTo(Math.cos(b) * 13, Math.sin(b) * 13); g.fill()
    }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill()
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -8, 4, 0, 7); g.fill()
  }
  return c
}

/** "Bedazzles" the edge of one photo. */
function drawTrim(g: CanvasRenderingContext2D, trim: TrimId, x: number, y: number, w: number, h: number, seed: number) {
  if (trim === 'none') return
  const rand = rng(seed + 77), around = 2 * (w + h)
  const point = (d: number): [number, number] => d < w ? [x + d, y] : d < w + h ? [x + w, y + d - w] : d < 2 * w + h ? [x + w - (d - w - h), y + h] : [x, y + h - (d - 2 * w - h)]
  if (trim === 'glitter') {
    const colors = ['#fff6d8', '#f0cf7c', '#d3a03c', '#ffffff', '#b9802a']
    for (let i = 0; i < around * 1.4; i++) {
      const [px, py] = point(rand() * around), spread = (rand() + rand() - 1) * 19, across = (rand() + rand() - 1) * 19, r = 1.5 + rand() * 3.2
      g.globalAlpha = 0.6 + rand() * 0.4; g.fillStyle = colors[Math.floor(rand() * 5)]; g.fillRect(px + spread, py + across, r, r)
    }
    g.globalAlpha = 1
    return
  }
  const beads = (trim === 'gems' ? ['#e0405e', '#3f8fd6', '#e9b440', '#35a57a', '#a864c9', '#f4f7ff'] : [trim === 'pearls' ? '#efe6da' : '#edc35c']).map(c => bead(trim, c))
  const size = trim === 'pearls' ? 32 : 40, step = trim === 'pearls' ? 34 : trim === 'gems' ? 46 : 62
  // Whole number per side keeps the corners neat
  const nx = Math.round(w / step), ny = Math.round(h / step)
  let k = seed
  const put = (px: number, py: number) => g.drawImage(beads[k++ % beads.length], px - size / 2, py - size / 2, size, size)
  for (let i = 0; i < nx; i++) put(x + w * i / nx, y)
  for (let i = 0; i < ny; i++) put(x + w, y + h * i / ny)
  for (let i = 0; i < nx; i++) put(x + w - w * i / nx, y + h)
  for (let i = 0; i < ny; i++) put(x, y + h - h * i / ny)
}

export const stripFonts = ['120px "Great Vibes"', '600 90px "Cormorant Garamond"', '500 40px "Jost"', yearFont]

function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, max: number, size: number, font: (n: number) => string) {
  g.font = font(size)
  const width = g.measureText(s).width
  if (width > max) g.font = font(size * max / width)
  g.fillText(s, x, y)
}

export interface StripOptions { showGreeting: boolean; trim: TrimId; layout: Layout; look: LookId; design: StripDesign; greeting: string; year: string; message: string }

/** The on-screen preview IS this canvas, so the export always matches it. */
export function drawStrip(photos: HTMLCanvasElement[], o: StripOptions): HTMLCanvasElement {
  const { layout: L, design: D } = o
  const { W, H, photosEnd } = stripSize(L)
  const c = make(W, H), g = c.getContext('2d')!
  if (D.background.length > 1) {
    const grad = g.createLinearGradient(0, 0, 0, H)
    D.background.forEach((x, i) => grad.addColorStop(i / (D.background.length - 1), x))
    g.fillStyle = grad
  } else g.fillStyle = D.background[0]
  g.fillRect(0, 0, W, H)

  if (D.confetti.length) {
    const rand = rng(2027)
    for (let i = 0; i < (W * H) / 9000; i++) {
      const x = rand() * W, y = rand() * H, r = 4 + rand() * 9, a = rand() * 6.3, kind = rand(), fade = rand()
      // Keep the middle of the footer clear for the words
      if (y > photosEnd + 20 && Math.abs(x - W / 2) < W * 0.48) continue
      g.save(); g.translate(x, y); g.rotate(a)
      g.globalAlpha = 0.45 + fade * 0.5; g.fillStyle = D.confetti[i % D.confetti.length]
      if (kind < 0.5) { g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.fill() } else g.fillRect(-r, -r / 3, r * 2, r / 1.5)
      g.restore()
    }
  }
  photos.slice(0, L.count).forEach((p, i) => {
    const x = L.pad + (i % L.cols) * (L.w + L.gap), y = L.pad + Math.floor(i / L.cols) * (L.h + L.gap)
    g.save(); g.beginPath(); g.roundRect(x, y, L.w, L.h, 14); g.clip()
    // Centre-crop, so a photo is never stretched when the format changes
    const s = Math.min(p.width / L.w, p.height / L.h), sw = L.w * s, sh = L.h * s
    g.drawImage(applyLook(p, o.look), (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, x, y, L.w, L.h); g.restore()
    g.strokeStyle = D.accent; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y, L.w, L.h, 14); g.stroke()
    drawTrim(g, o.trim, x, y, L.w, L.h, i + 1)
  })
  g.textAlign = 'center'; g.textBaseline = 'middle'
  // The wording scales with the footer, so it is equally bold on every format
  const k = L.footer / 600, max = W - L.pad * 1.7, mid = W / 2, at = (y: number) => photosEnd + y * k
  const message = o.message.trim()
  const small = (n: number) => `500 ${n}px "Jost"`, script = (n: number) => `${n}px "Great Vibes"`
  g.fillStyle = D.ink
  if (o.showGreeting) {
    const down = message ? 0 : 40
    text(g, o.greeting, mid, at(128 + down), max, 172 * k, script)
    drawYear(g, o.year, mid, at(330 + down), 262 * k, max, D.foil)
    g.fillStyle = D.ink
    if (message) text(g, message, mid, at(510), max, 56 * k, small)
  } else {
    // Only the guest's own words
    if (message) text(g, message, mid, at(300), max, 200 * k, script)
  }
  // A small signature, so a shared photo says where it was taken
  g.fillStyle = D.ink; g.globalAlpha = 0.8
  g.textAlign = 'right'; text(g, 'BEBC', W - L.pad, at(570), max, 32 * k, small)
  g.globalAlpha = 1
  return c
}

export async function exportJpeg(c: HTMLCanvasElement): Promise<Blob> {
  let blob: Blob | null = null
  for (const q of [0.92, 0.86, 0.8, 0.72, 0.62, 0.5]) {
    blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', q))
    if (blob && blob.size < 1_950_000) break
  }
  if (!blob) throw new Error('Could not create the image')
  return blob
}
