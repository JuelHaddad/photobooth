/** Large gold-foil numerals with a fine rule on either side. */
export const yearFont = '600 100px "Bodoni Moda"'

export function drawYear(g: CanvasRenderingContext2D, year: string, cx: number, cy: number, size: number, max: number, foil: string[]) {
  g.save()
  g.font = `600 ${size}px "Bodoni Moda"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  // Placed digit by digit: Safari's canvas has no dependable letter spacing
  const digits = [...year], gap = size * 0.05, widths = digits.map(d => g.measureText(d).width)
  const total = widths.reduce((a, b) => a + b, 0) + gap * (digits.length - 1), base = cy + size * 0.35
  const gold = g.createLinearGradient(cx - total / 2, cy - size * 0.35, cx + total / 2, cy + size * 0.35)
  foil.forEach((c, i) => gold.addColorStop(i / (foil.length - 1), c))
  g.fillStyle = gold
  let x = cx - total / 2
  digits.forEach((d, i) => { g.fillText(d, x + widths[i] / 2, base); x += widths[i] + gap })
  const near = total / 2 + size * 0.22, far = max / 2
  if (far - near > size * 0.2) for (const s of [-1, 1]) {
    const fade = g.createLinearGradient(cx + s * near, 0, cx + s * far, 0)
    fade.addColorStop(0, foil[1]); fade.addColorStop(1, foil[1] + '00')
    g.fillStyle = fade; g.fillRect(Math.min(cx + s * near, cx + s * far), cy - size * 0.008, far - near, size * 0.016)
  }
  g.restore()
}
