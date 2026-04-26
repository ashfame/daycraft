import { HashRouter, Route, Routes } from 'react-router-dom'
import { EditorPage } from './pages/EditorPage'
import { ManageTripsPage } from './pages/ManageTripsPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/manage-trips" element={<ManageTripsPage />} />
      </Routes>
    </HashRouter>
  )
}
