/** Bouncy balloon-style digits with a sticker outline, flanked by a heart and a star. */
export const yearFont = '700 100px "Fredoka"'

export function drawYear(g: CanvasRenderingContext2D, year: string, cx: number, cy: number, size: number, colors: string[]) {
  const step = size * 0.68, digits = [...year], left = cx - step * (digits.length - 1) / 2
  g.save()
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'
  g.font = `700 ${size}px "Fredoka"`
  const each = (paint: (d: string, i: number) => void) => digits.forEach((d, i) => {
    g.save(); g.translate(left + i * step, cy + (i % 2 ? 1 : -1) * size * 0.05); g.rotate((i % 2 ? 1 : -1) * 0.1)
    paint(d, i); g.restore()
  })
  const base = size * 0.35
  // All outlines first, so neighbours never cut into each other
  each(d => { g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = size * 0.1; g.shadowOffsetY = size * 0.05; g.strokeStyle = '#fffaf0'; g.lineWidth = size * 0.2; g.strokeText(d, 0, base) })
  each((d, i) => {
    g.fillStyle = colors[i % colors.length]; g.fillText(d, 0, base)
    const shine = g.createLinearGradient(0, -size * 0.4, 0, size * 0.4)
    shine.addColorStop(0, 'rgba(255,255,255,.6)'); shine.addColorStop(0.45, 'rgba(255,255,255,0)'); shine.addColorStop(1, 'rgba(110,40,30,.28)')
    g.fillStyle = shine; g.fillText(d, 0, base)
  })
  const side = step * (digits.length / 2) + size * 0.42, r = size * 0.2
  const charm = (x: number, y: number, turn: number, color: string, path: () => void) => {
    g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); path(); g.closePath()
    g.strokeStyle = '#fffaf0'; g.lineWidth = size * 0.09; g.stroke(); g.fillStyle = color; g.fill(); g.restore()
  }
  charm(cx - side, cy + size * 0.06, -0.25, colors[1 % colors.length], () => {
    g.moveTo(0, r); g.bezierCurveTo(-r * 2, -r * 0.3, -r * 0.9, -r * 1.5, 0, -r * 0.45); g.bezierCurveTo(r * 0.9, -r * 1.5, r * 2, -r * 0.3, 0, r)
  })
  charm(cx + side, cy - size * 0.02, 0.2, colors[0], () => {
    for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.5 : r * 1.15, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q) }
  })
  g.restore()
}
