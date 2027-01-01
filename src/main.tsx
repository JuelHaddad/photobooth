import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/bodoni-moda/latin-600.css'
import '@fontsource/jost/latin-400.css'
import '@fontsource/jost/latin-500.css'
import './styles.css'

const isPhoto = location.hash.startsWith('#p/')
document.documentElement.classList.add(isPhoto ? 'is-viewer' : 'is-booth')
const Page = lazy(() => isPhoto ? import('./Viewer') : import('./App'))
createRoot(document.getElementById('root')!).render(<Suspense fallback={null}><Page /></Suspense>)
