import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// Offline support: after the first online visit, the service worker caches
// the app shell and the last fetched board data, so the TV board keeps
// loading when the Wi-Fi drops. Registration is production-only so local
// development never serves a stale cached build.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline caching is best-effort; the board still works online.
    });
  });
}
