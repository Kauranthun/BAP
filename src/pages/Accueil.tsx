import { Link, Navigate } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Chargement } from '../components/ui'

// Accueil : visiteur → présentation ; connecté → son espace.
export default function Accueil() {
  const { session, chargement } = useAuth()
  if (chargement) return <Chargement />
  if (session) return <Navigate to="/profil" replace />
  return (
    <section className="py-10 text-center">
      <h1 className="text-3xl font-bold text-sky-900">Brigade anti-plastique</h1>
      <p className="mt-3 text-slate-700">Trouvez une action de ramassage près de chez vous sur la rade de Brest.</p>
      <div className="mt-8 space-y-3">
        <Link to="/inscription" className="block rounded-lg bg-sky-700 px-4 py-3 font-semibold text-white">
          Créer un compte
        </Link>
        <Link to="/connexion" className="block rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold">
          Se connecter
        </Link>
      </div>
    </section>
  )
}
