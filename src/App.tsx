import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import RouteProtegee from './auth/RouteProtegee'
import GardeOnglet from './components/GardeOnglet'
import Layout from './components/Layout'
import { base } from './lib/base'
import Accueil from './pages/Accueil'
import Actions from './pages/Actions'
import Connexion from './pages/Connexion'
import DetailAction from './pages/DetailAction'
import EspaceAdmin from './pages/EspaceAdmin'
import EspaceAssociation from './pages/EspaceAssociation'
import Inscription from './pages/Inscription'
import InscritsAction from './pages/InscritsAction'
import MesInscriptions from './pages/MesInscriptions'
import MonProfil from './pages/MonProfil'
import NouvelleAction from './pages/NouvelleAction'
import Signalements from './pages/Signalements'
import Signaler from './pages/Signaler'

// Ouvre la base dès le chargement : vérifie tout de suite qu'aucun autre onglet ne l'utilise.
void base()

export default function App() {
  return (
    <GardeOnglet>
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
                <Route path="actions/:id" element={<DetailAction />} />
                <Route path="inscriptions" element={<MesInscriptions />} />
                <Route path="profil" element={<MonProfil />} />
                <Route path="signaler" element={<Signaler />} />
                <Route path="signalements" element={<Signalements />} />
                <Route path="association" element={<EspaceAssociation />} />
                <Route path="association/nouvelle" element={<NouvelleAction />} />
                <Route path="association/actions/:id" element={<InscritsAction />} />
                <Route path="admin" element={<EspaceAdmin />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GardeOnglet>
  )
}
