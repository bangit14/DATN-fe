// Polyfill global for libraries like sockjs-client
if (typeof window !== 'undefined') {
  (window as any).global = window;
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n.js'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './assets/styles/tailwind.css'
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
