import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Bouton, Champ, Titre } from '../components/ui'
import { connecter, ErreurApi } from '../lib/api'

export default function Connexion() {
  const { session } = useAuth()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  // Une fois connecté, l'accueil redirige vers l'espace du rôle.
  if (session) return <Navigate to="/" replace />

  async function seConnecter(e: FormEvent) {
    e.preventDefault()
    setErreur(null)
    if (!email.trim() || !motDePasse) return setErreur('Renseignez votre email et votre mot de passe.')
    setEnvoi(true)
    try {
      await connecter(email, motDePasse)
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Une erreur est survenue. Réessayez.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section>
      <Titre>Se connecter</Titre>
      <form onSubmit={seConnecter} noValidate className="space-y-4">
        <Champ
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          required
        />
        <Champ
          label="Mot de passe"
          type="password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          autoComplete="current-password"
          required
        />
        {erreur && <Alerte type="erreur">{erreur}</Alerte>}
        <Bouton type="submit" disabled={envoi}>
          {envoi ? 'Connexion…' : 'Se connecter'}
        </Bouton>
      </form>
      <p className="mt-6 text-center text-sm text-slate-700">
        Pas encore de compte ?{' '}
        <Link to="/inscription" className="inline-block min-h-11 content-center font-semibold text-sky-700 underline">
          Créer un compte
        </Link>
      </p>
    </section>
  )
}
