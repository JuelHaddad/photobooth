/** Original artwork. Add a sticker by adding an entry here and its id to a mode's `stickers` list. */
const star = 'M50 8l12.500 27 29.500 3.500-21.800 20.200 5.800 29.200L50 73.300 24 87.900l5.800-29.200L8 38.500 37.500 35z'
const art: Record<string, [string, string]> = {
  hat: ['Party hat', '<path d="M50 14L82 82Q50 96 18 82z" fill="#2c4a8c"/><path d="M41 33l21 6 6 14-34-6zM29 60l45 8 5 11-56-7z" fill="#e8c36a"/><circle cx="50" cy="14" r="10" fill="#f6ead0"/><path d="M18 82q32 14 64 0" fill="none" stroke="#f6ead0" stroke-width="6" stroke-linecap="round"/>'],
  crown: ['Crown', '<path d="M12 30l19 20L50 16l19 34 19-20-8 50H20z" fill="#e5b94f" stroke="#a97a1f" stroke-width="3" stroke-linejoin="round"/><path d="M20 70h60l-1.600 10H21.600z" fill="#c4902f"/><circle cx="50" cy="59" r="6" fill="#b1364a"/><circle cx="32" cy="61" r="4" fill="#3f78b5"/><circle cx="68" cy="61" r="4" fill="#3f78b5"/><g fill="#fff3cf"><circle cx="12" cy="28" r="5"/><circle cx="50" cy="14" r="6"/><circle cx="88" cy="28" r="5"/></g>'],
  shades: ['Party glasses', '<path d="M4 34h92v8q-3 30-24 30T51 50q-1-3-2 0-2 22-21 22T5 42z" fill="#e5b94f"/><path d="M11 41h32q-1 24-16 24T11 41zM57 41h32q-1 24-16 24T57 41z" fill="#141b3a"/><path d="M17 45h9l-6 11zM63 45h9l-6 11z" fill="#fff" opacity=".45"/>'],
  bow: ['Bow', '<path d="M50 50C30 20 10 22 10 34v32c0 12 20 14 40-16zM50 50c20-30 40-28 40-16v32c0 12-20 14-40-16z" fill="#b1364a"/><path d="M50 50C36 38 22 36 16 40M50 50c14-12 28-14 34-10" stroke="#7d2032" stroke-width="3" fill="none"/><rect x="41" y="39" width="18" height="22" rx="7" fill="#d35a6c"/>'],
  heart: ['Heart', '<path d="M50 88C16 62 8 46 10 32 13 12 38 8 50 28 62 8 87 12 90 32c2 14-6 30-40 56z" fill="#cf4a5f"/><path d="M22 36q2-14 15-14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>'],
  star: ['Gold star', `<path d="${star}" fill="#e8bd55" stroke="#b98a2b" stroke-width="3" stroke-linejoin="round"/><path d="M50 20v45L30 78l5-22z" fill="#fff" opacity=".28"/>`],
  sparkle: ['Sparkle', '<path d="M46 6q5 35 38 40-33 5-38 40Q41 51 8 46 41 41 46 6z" fill="#fff1c4" stroke="#dcae4e" stroke-width="2.500"/><path d="M80 62q2 14 15 16-13 2-15 16-2-14-15-16 13-2 15-16z" fill="#fff1c4" stroke="#dcae4e" stroke-width="2"/>'],
  gem: ['Gem', '<path d="M26 18h48l20 24-44 46L6 42z" fill="#6cb8dd"/><path d="M26 18l10 24h28l10-24z" fill="#b9e6f7"/><path d="M36 42h28L50 88z" fill="#8fd0ea"/><path d="M6 42h30l14 46z" fill="#4f9cc7"/><path d="M26 18l10 24H6z" fill="#90d3ec"/>'],
  balloon: ['Balloon', '<path d="M50 72q-9 12 1 25" stroke="#e8c98a" stroke-width="2.500" fill="none"/><ellipse cx="50" cy="38" rx="27" ry="33" fill="#d9a441"/><path d="M50 70l-6 8h12z" fill="#b5812c"/><ellipse cx="39" cy="27" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(25 39 27)"/>'],
  firework: ['Firework', `<g stroke-width="4.500" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 ${i % 2 ? 36 : 34}V${i % 2 ? 22 : 10}" stroke="${['#f0c869', '#e0647a', '#fff1c4'][i % 3]}"/>`).join('')}</g><circle cx="50" cy="50" r="6" fill="#fff1c4"/>`],
  popper: ['Confetti popper', '<path d="M10 92l20-48 28 28z" fill="#2c4a8c"/><path d="M17 75l10 10M24 58l20 20" stroke="#e8c36a" stroke-width="6"/><ellipse cx="44" cy="58" rx="7" ry="20" transform="rotate(-45 44 58)" fill="#f6ead0"/><path d="M50 44q0-20 16-28M60 52q20 2 30-8" stroke="#e8bd55" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#cf4a5f"><circle cx="46" cy="20" r="5"/><circle cx="84" cy="62" r="5"/></g><g fill="#6cb8dd"><rect x="66" y="30" width="9" height="9" transform="rotate(20 70 34)"/><rect x="82" y="16" width="8" height="8"/></g><circle cx="60" cy="8" r="4" fill="#4d8a6e"/>'],
  disco: ['Disco ball', '<path d="M50 4v16" stroke="#cfd6e6" stroke-width="4"/><circle cx="50" cy="55" r="36" fill="#aeb9d2"/><path d="M18 40h64M14 55h72M18 70h64M50 19v72M50 19q-34 36 0 72M50 19q34 36 0 72" stroke="#6f7ca0" stroke-width="2.500" fill="none"/><path d="M34 28h14v11H30zM52 41h15v13H52zM22 57h12v12H24z" fill="#fff" opacity=".85"/>'],
  moon: ['Moon', '<path d="M64 10A42 42 0 1 0 90 66 34 34 0 0 1 64 10z" fill="#f3dfae" stroke="#cda654" stroke-width="3"/><path d="M78 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff1c4"/>'],
  dove: ['Dove', '<path d="M8 58q18 6 28-6Q30 22 54 8q-2 20 8 32 4-10 16-10 8 0 10 7l8 4-9 4q-4 34-40 33-22 0-39-20z" fill="#fff" stroke="#b9c3da" stroke-width="2.500" stroke-linejoin="round"/><circle cx="80" cy="37" r="2.300" fill="#1b2447"/><path d="M42 54q12 6 22-6" stroke="#b9c3da" stroke-width="2.500" fill="none"/>'],
}

export const stickerName = (id: string) => art[id][0]
export const stickerUrl = (id: string) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 100 100">${art[id][1]}</svg>`)

const images = new Map<string, HTMLImageElement>()
export function loadStickers(ids: string[]) {
  return Promise.allSettled(ids.map(id => new Promise<void>((yes, no) => {
    const i = new Image(480, 480)
    i.onload = () => { images.set(id, i); yes() }
    i.onerror = no; i.src = stickerUrl(id)
  })))
}

/** Position, size and rotation are in strip pixels, so the export matches the preview. */
export interface Sticker { key: number; id: string; x: number; y: number; size: number; rot: number }

export function compose(out: HTMLCanvasElement, base: HTMLCanvasElement, stickers: Sticker[]) {
  const g = out.getContext('2d')!
  g.drawImage(base, 0, 0)
  for (const s of stickers) {
    const img = images.get(s.id)
    if (!img) continue
    g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.drawImage(img, -s.size / 2, -s.size / 2, s.size, s.size); g.restore()
  }
}
