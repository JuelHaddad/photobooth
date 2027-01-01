const bundle = (text: string) => text.match(/assets\/index-[\w-]+\.js/)?.[0]

/** Reloads when a newer version has been published. Only call while no guest is using the booth. */
export async function updateIfNeeded(stillIdle: () => boolean) {
  try {
    const mine = bundle(document.querySelector<HTMLScriptElement>('script[type=module][src]')?.src ?? '')
    if (!mine || !navigator.onLine) return
    const res = await fetch(location.pathname, { cache: 'reload' })
    const latest = res.ok ? bundle(await res.text()) : undefined
    // Try each version once, so a slow cache can never cause a reload loop
    if (!latest || latest === mine || sessionStorage.getItem('booth-tried') === latest || !stillIdle()) return
    sessionStorage.setItem('booth-tried', latest)
    location.reload()
  } catch { /* offline: keep the version we have */ }
}
