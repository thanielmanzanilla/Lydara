/** Starts the app: draws App inside the "root" element of index.html. */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './app/App.tsx'

// StrictMode runs extra checks during development to help find bugs.
// BrowserRouter lets the app read and change the address in the browser.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
