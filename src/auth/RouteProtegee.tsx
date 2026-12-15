import { Navigate, Outlet, useLocation } from 'react-router'
import { Alerte, Chargement } from '../components/ui'
import { accueilDuRole, peutAcceder } from '../lib/roles'
import { useAuth } from './contexte'

/**
 * Garde d'écran (TECH-03) : redirige vers la connexion si personne n'est connecté,
 * et vers l'accueil du rôle si l'écran n'est pas autorisé.
 * La vraie sécurité est la RLS côté base ; ceci n'est que la navigation.
 */
export default function RouteProtegee() {
  const { session, profil, chargement } = useAuth()
  const { pathname } = useLocation()

  if (chargement) return <Chargement />
  if (!session) return <Navigate to="/connexion" replace />
  if (!profil) return <Alerte type="erreur">Profil introuvable. Déconnectez-vous puis reconnectez-vous.</Alerte>
  if (!peutAcceder(profil.role, pathname)) return <Navigate to={accueilDuRole(profil.role)} replace />
  return <Outlet />
}
