import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alerte, Bouton, Champ, Titre } from '../components/ui'
import { traduireErreurAuth } from '../lib/erreurs'
import { emailValide, LONGUEUR_MIN, verifierMotDePasse } from '../lib/motDePasse'
import { supabase } from '../lib/supabase'

type TypeCompte = 'citoyen' | 'association'

export default function Inscription() {
  const navigate = useNavigate()
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [typeCompte, setTypeCompte] = useState<TypeCompte>('citoyen')
  const [erreur, setErreur] = useState<string | null>(null)
  const [aConfirmer, setAConfirmer] = useState(false)
  const [envoi, setEnvoi] = useState(false)

  const verification = verifierMotDePasse(motDePasse)

  async function creerCompte(e: FormEvent) {
    e.preventDefault()
    setErreur(null)
    if (nom.trim().length < 2) return setErreur('Indiquez un nom ou pseudo (2 caractères minimum).')
    if (!emailValide(email)) return setErreur('Adresse email invalide.')
    if (!verification.valide) return setErreur(`Mot de passe trop faible : il faut ${verification.erreurs.join(', ')}.`)

    setEnvoi(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: motDePasse,
      options: { data: { nom: nom.trim(), role: typeCompte }, emailRedirectTo: window.location.origin },
    })
    setEnvoi(false)

    if (error) return setErreur(traduireErreurAuth(error.message))
    // Quand la confirmation d'email est active, Supabase ne renvoie pas d'erreur pour un email déjà pris
    // mais un utilisateur sans identité : on le détecte ici.
    if (data.user && data.user.identities?.length === 0) return setErreur('Un compte existe déjà avec cet email.')
    if (data.session) return navigate('/', { replace: true })
    setAConfirmer(true)
  }

  if (aConfirmer) {
    return (
      <section>
        <Titre>Vérifiez vos emails</Titre>
        <Alerte type="succes">
          Compte créé. Cliquez sur le lien envoyé à <strong>{email}</strong> pour l’activer, puis connectez-vous.
        </Alerte>
        <Link to="/connexion" className="mt-6 block text-center font-semibold text-sky-700 underline">
          Aller à la connexion
        </Link>
      </section>
    )
  }

  return (
    <section>
      <Titre>Créer un compte</Titre>
      <form onSubmit={creerCompte} noValidate className="space-y-4">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-800">Je suis</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['citoyen', 'Citoyen bénévole'],
                ['association', 'Une association'],
              ] as const
            ).map(([valeur, libelle]) => (
              <label
                key={valeur}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-lg border px-2 text-center text-sm font-medium ${
                  typeCompte === valeur ? 'border-sky-700 bg-sky-50 text-sky-900' : 'border-slate-300 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="typeCompte"
                  value={valeur}
                  checked={typeCompte === valeur}
                  onChange={() => setTypeCompte(valeur)}
                  className="sr-only"
                />
                {libelle}
              </label>
            ))}
          </div>
          {typeCompte === 'association' && (
            <p className="mt-2 text-xs text-slate-600">
              Un administrateur BAP devra valider votre compte avant que vous puissiez publier des actions.
            </p>
          )}
        </fieldset>

        <Champ
          label={typeCompte === 'association' ? 'Nom de l’association' : 'Nom ou pseudo'}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          autoComplete={typeCompte === 'association' ? 'organization' : 'nickname'}
          maxLength={80}
          required
        />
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
          autoComplete="new-password"
          required
          aide={
            motDePasse && !verification.valide
              ? `Il manque : ${verification.erreurs.join(', ')}.`
              : `${LONGUEUR_MIN} caractères minimum, avec majuscule, minuscule et chiffre.`
          }
        />

        {erreur && <Alerte type="erreur">{erreur}</Alerte>}
        <Bouton type="submit" disabled={envoi}>
          {envoi ? 'Création…' : 'Créer mon compte'}
        </Bouton>
      </form>
      <p className="mt-6 text-center text-sm text-slate-700">
        Déjà inscrit ?{' '}
        <Link to="/connexion" className="font-semibold text-sky-700 underline">
          Se connecter
        </Link>
      </p>
    </section>
  )
}
