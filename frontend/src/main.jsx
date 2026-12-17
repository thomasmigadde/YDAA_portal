import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
//import ReactDOM from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import App from './App.jsx'
import './CSS/index.css'
import './CSS/App.css'
import { NavigationProvider } from './pages/useNavigation.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <NavigationProvider>
        <App/>
      </NavigationProvider>
    </BrowserRouter>
  </StrictMode>,
)