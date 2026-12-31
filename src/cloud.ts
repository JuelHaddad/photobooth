import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BUCKET, LINK_SECONDS, SUPABASE_ANON_KEY, SUPABASE_URL, supabaseReady } from './config/supabase'

const client: SupabaseClient | null = supabaseReady
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  : null
const db = () => { if (!client) throw new Error('Supabase is not set up yet'); return client }

export async function signedInEmail() {
  if (!client) return null
  return (await client.auth.getSession()).data.session?.user.email ?? null
}
export async function signIn(email: string, password: string) {
  const { error } = await db().auth.signInWithPassword({ email, password })
  if (error) throw error
}
export async function signOut() { await db().auth.signOut({ scope: 'local' }) }

function within<T>(p: PromiseLike<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, no) => setTimeout(() => no(new Error('This is taking too long')), ms))])
}

export async function uploadStrip(name: string, blob: Blob) {
  if (!(await within(signedInEmail(), 10_000))) throw new Error('The booth is not signed in. Please ask the host.')
  const { error } = await within(db().storage.from(BUCKET).upload(name, blob, { contentType: 'image/jpeg', upsert: false }), 30_000)
  // "Already exists" on a retry means the earlier upload did arrive.
  if (error && !/exist|duplicate/i.test(error.message)) throw error
}

export async function makeGuestLink(name: string) {
  const { data, error } = await within(db().storage.from(BUCKET).createSignedUrl(name, LINK_SECONDS), 15_000)
  if (error) throw error
  const token = new URL(data.signedUrl).searchParams.get('token')
  if (!token) throw new Error('No link was returned')
  // After '#', so the token is never sent to GitHub's servers.
  return `${location.origin}${location.pathname}#p/${name}/${token}`
}

export async function deleteAllPhotos() {
  let total = 0
  for (;;) {
    const { data, error } = await db().storage.from(BUCKET).list('', { limit: 100 })
    if (error) throw error
    const names = data.filter(f => f.id).map(f => f.name)
    if (!names.length) return total
    const res = await db().storage.from(BUCKET).remove(names)
    if (res.error) throw res.error
    if (!res.data.length) throw new Error('Supabase did not allow the photos to be deleted')
    total += res.data.length
  }
}
