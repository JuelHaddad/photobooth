let stream: MediaStream | null = null

export async function getCamera(): Promise<MediaStream> {
  const track = stream?.getVideoTracks()[0]
  if (stream && track?.readyState === 'live' && !track.muted) return stream
  stopCamera()
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera needs a secure (https) page')
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false, video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
  })
  return stream
}
export function stopCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null }

/** Centre-crops exactly what the preview shows. Saved un-mirrored so writing reads correctly. */
export function snap(video: HTMLVideoElement, w: number, h: number): HTMLCanvasElement {
  const vw = video.videoWidth, vh = video.videoHeight
  if (!vw || !vh) throw new Error('Camera is not ready')
  const s = Math.max(w / vw, h / vh), sw = w / s, sh = h / s
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d')!.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h)
  return c
}
