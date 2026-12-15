import { Link } from 'react-router'
import { useAuth } from '../auth/contexte'

// Page d'accueil provisoire : remplacée par les écrans par rôle (TECH-03).
export default function Accueil() {
  const { profil } = useAuth()
  return (
    <section className="py-10 text-center">
      <h1 className="text-3xl font-bold text-sky-900">Hello BAP</h1>
      {profil ? (
        <p className="mt-4 text-slate-700">Bonjour {profil.nom}, votre compte est créé.</p>
      ) : (
        <Link to="/inscription" className="mt-6 inline-block font-semibold text-sky-700 underline">
          Créer un compte
        </Link>
      )}
    </section>
  )
}
