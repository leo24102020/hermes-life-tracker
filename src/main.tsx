import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Регистрация PWA Service Worker (с учётом base path для GitHub Pages)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(swUrl)
      .then(reg => console.log('Hermes Life: Service Worker зарегистрирован!', reg.scope))
      .catch(err => console.error('Hermes Life: Ошибка регистрации SW:', err));
  });
}
