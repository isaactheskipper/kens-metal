import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'
import './styles/pages.css'
import './styles/quoteBuilder.css'

// Restore the route captured by public/404.html on GitHub Pages.
const redirect = sessionStorage.getItem('kens-metal-redirect')
if (redirect) {
  sessionStorage.removeItem('kens-metal-redirect')
  window.history.replaceState(null, '', `${import.meta.env.BASE_URL}${redirect}`)
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>
)
