import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/main.css'

// This entry mounts Home. The other pages mount from about.jsx and contact.jsx.
createRoot(document.getElementById('root')).render(<App />)
