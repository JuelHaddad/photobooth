let ctx: AudioContext | null = null

/** Must be called from a tap: Safari only starts audio after one. */
export function unlockAudio() {
  try { ctx ??= new AudioContext(); void ctx.resume().catch(() => {}) } catch { /* no audio, no problem */ }
}
export function beep(high = false) {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain()
  o.frequency.value = high ? 1046 : 698
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.18, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.25)
}
export function shutter() {
  if (!ctx || ctx.state !== 'running') return
  for (const [delay, level] of [[0, 0.5], [0.09, 0.35]]) {
    const len = Math.floor(ctx.sampleRate * 0.05), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    const s = ctx.createBufferSource(), g = ctx.createGain()
    s.buffer = buf; g.gain.value = level
    s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + delay)
  }
}
