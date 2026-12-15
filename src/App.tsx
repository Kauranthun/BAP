import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import RouteProtegee from './auth/RouteProtegee'
import ConfigManquante from './components/ConfigManquante'
import Layout from './components/Layout'
import { supabaseConfigure } from './lib/supabase'
import Accueil from './pages/Accueil'
import Actions from './pages/Actions'
import Connexion from './pages/Connexion'
import EspaceAdmin from './pages/EspaceAdmin'
import EspaceAssociation from './pages/EspaceAssociation'
import Inscription from './pages/Inscription'
import MonProfil from './pages/MonProfil'

export default function App() {
  if (!supabaseConfigure) return <ConfigManquante />
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Écrans publics */}
            <Route index element={<Accueil />} />
            <Route path="inscription" element={<Inscription />} />
            <Route path="connexion" element={<Connexion />} />
            {/* Écrans protégés : l'accès par rôle est défini dans src/lib/roles.ts */}
            <Route element={<RouteProtegee />}>
              <Route path="actions" element={<Actions />} />
              <Route path="profil" element={<MonProfil />} />
              <Route path="association" element={<EspaceAssociation />} />
              <Route path="admin" element={<EspaceAdmin />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
