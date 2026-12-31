import type { StripDesign } from './config/modes'

export type LayoutId = 'strip4' | 'strip3' | 'grid' | 'polaroid'
export interface Layout { id: LayoutId; name: string; count: number; cols: number; w: number; h: number; pad: number; gap: number; footer: number }
export const layouts: Layout[] = [
  { id: 'strip4', name: 'Classic strip', count: 4, cols: 1, w: 1080, h: 810, pad: 60, gap: 36, footer: 400 },
  { id: 'strip3', name: 'Three photos', count: 3, cols: 1, w: 1080, h: 810, pad: 60, gap: 36, footer: 400 },
  { id: 'grid', name: 'Two by two', count: 4, cols: 2, w: 880, h: 660, pad: 64, gap: 36, footer: 400 },
  { id: 'polaroid', name: 'Polaroid', count: 1, cols: 1, w: 1080, h: 1080, pad: 70, gap: 0, footer: 380 },
]

export type LookId = 'normal' | 'bw' | 'sepia' | 'vintage' | 'glow'
export const looks: { id: LookId; name: string }[] = [
  { id: 'normal', name: 'Normal' }, { id: 'vintage', name: 'Vintage film' }, { id: 'bw', name: 'Black & white' },
  { id: 'sepia', name: 'Sepia' }, { id: 'glow', name: 'Soft glow' },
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

export const stripFonts = ['120px "Great Vibes"', '600 90px "Cormorant Garamond"', '500 40px "Jost"']

function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, max: number, size: number, font: (n: number) => string) {
  g.font = font(size)
  const width = g.measureText(s).width
  if (width > max) g.font = font(size * max / width)
  g.fillText(s, x, y)
}

export interface StripOptions { layout: Layout; look: LookId; design: StripDesign; greeting: string; year: string; message: string; eventName: string }

/** The on-screen preview IS this canvas, so the export always matches it. */
export function drawStrip(photos: HTMLCanvasElement[], o: StripOptions): HTMLCanvasElement {
  const { layout: L, design: D } = o
  const rows = Math.ceil(L.count / L.cols)
  const W = L.pad * 2 + L.cols * L.w + (L.cols - 1) * L.gap
  const photosEnd = L.pad + rows * L.h + (rows - 1) * L.gap
  const H = photosEnd + L.footer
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
      if (y > photosEnd + 20 && Math.abs(x - W / 2) < W * 0.4) continue
      g.save(); g.translate(x, y); g.rotate(a)
      g.globalAlpha = 0.45 + fade * 0.5; g.fillStyle = D.confetti[i % D.confetti.length]
      if (kind < 0.5) { g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.fill() } else g.fillRect(-r, -r / 3, r * 2, r / 1.5)
      g.restore()
    }
  }
  photos.slice(0, L.count).forEach((p, i) => {
    const x = L.pad + (i % L.cols) * (L.w + L.gap), y = L.pad + Math.floor(i / L.cols) * (L.h + L.gap)
    g.save(); g.beginPath(); g.roundRect(x, y, L.w, L.h, 14); g.clip()
    g.drawImage(applyLook(p, o.look), x, y, L.w, L.h); g.restore()
    g.strokeStyle = D.accent; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y, L.w, L.h, 14); g.stroke()
  })
  g.textAlign = 'center'; g.textBaseline = 'middle'
  const max = W - L.pad * 2.6, mid = W / 2
  g.fillStyle = D.ink
  text(g, o.greeting, mid, photosEnd + 112, max, 138, n => `${n}px "Great Vibes"`)
  g.fillStyle = D.accent
  text(g, o.year, mid, photosEnd + 220, max, 92, n => `600 ${n}px "Cormorant Garamond"`)
  g.fillStyle = D.ink
  const line = [o.message.trim(), o.eventName.trim()].filter(Boolean).join('  ·  ')
  if (line) text(g, line, mid, photosEnd + 316, max, 46, n => `500 ${n}px "Jost"`)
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
