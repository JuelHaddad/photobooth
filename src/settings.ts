export interface Settings { boothName: string; eventName: string; year: string; timer: number }

const KEY = 'booth-settings'
const PIN_KEY = 'booth-pin'
const defaults: Settings = { boothName: 'BEBC Photobooth', eventName: '', year: '', timer: 3 }

export function loadSettings(): Settings {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return defaults }
}
export function saveSettings(s: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ }
}
/** July-December counts towards the coming year; January-June uses the current one. */
export function displayYear(s: Settings, now = new Date()) {
  return s.year.trim() || String(now.getFullYear() + (now.getMonth() >= 6 ? 1 : 0))
}
async function hash(pin: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('booth:' + pin))
  return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, '0')).join('')
}
export const hasPin = () => Boolean(localStorage.getItem(PIN_KEY))
export const setPin = async (pin: string) => localStorage.setItem(PIN_KEY, await hash(pin))
export const checkPin = async (pin: string) => localStorage.getItem(PIN_KEY) === await hash(pin)
