import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import ConfigManquante from './components/ConfigManquante'
import Layout from './components/Layout'
import { supabaseConfigure } from './lib/supabase'
import Accueil from './pages/Accueil'
import Connexion from './pages/Connexion'
import Inscription from './pages/Inscription'
import MonProfil from './pages/MonProfil'

export default function App() {
  if (!supabaseConfigure) return <ConfigManquante />
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Accueil />} />
            <Route path="inscription" element={<Inscription />} />
            <Route path="connexion" element={<Connexion />} />
            <Route path="profil" element={<MonProfil />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
