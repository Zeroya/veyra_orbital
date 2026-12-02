import { BrowserRouter } from 'react-router-dom'
import { SiteShell } from './components/SiteShell'

export default function App() {
  return (
    <BrowserRouter>
      <SiteShell />
    </BrowserRouter>
  )
}
