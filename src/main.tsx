import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fraunces/600.css'
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles.css'
import { App } from './App'

const root = document.getElementById('root')
if (!root) {
  throw new Error('The page is missing its root element.')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
