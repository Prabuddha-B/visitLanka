import { createRoot } from 'react-dom/client'
import {Provider} from 'react-redux'
import {store} from './travel/model'
import {Notice} from './travel/Collection'
import App from './App.jsx'
import './styles/main.css'

// This entry mounts Home. The other pages mount from about.jsx and contact.jsx.
createRoot(document.getElementById('root')).render(<Provider store={store}><App /><Notice /></Provider>)
