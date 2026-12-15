import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Alerte, Bouton, Champ, Titre } from '../components/ui'
import { creerCompte as creerCompteLocal, ErreurApi } from '../lib/api'
import { emailValide, LONGUEUR_MIN, verifierMotDePasse } from '../lib/motDePasse'
import type { TypeStructure } from '../lib/types'

type TypeCompte = 'citoyen' | 'association' | 'groupe'

const TYPES: [TypeCompte, string][] = [
  ['citoyen', 'Citoyen'],
  ['association', 'Association'],
  ['groupe', 'École / entreprise'],
]

const LIBELLE_NOM: Record<TypeCompte, string> = {
  citoyen: 'Nom ou pseudo',
  association: 'Nom de l’association',
  groupe: 'Nom de l’établissement ou de l’entreprise',
}

function Choix<T extends string>({
  nom,
  options,
  valeur,
  onChange,
}: {
  nom: string
  options: [T, string][]
  valeur: T | ''
  onChange: (v: T) => void
}) {
  return (
    <div className={`grid gap-2 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {options.map(([v, libelle]) => (
        <label
          key={v}
          className={`flex min-h-12 cursor-pointer items-center justify-center rounded-lg border px-1 text-center text-sm font-medium leading-tight ${
            valeur === v ? 'border-sky-700 bg-sky-50 text-sky-900' : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          <input
            type="radio"
            name={nom}
            value={v}
            checked={valeur === v}
            onChange={() => onChange(v)}
            className="sr-only"
          />
          {libelle}
        </label>
      ))}
    </div>
  )
}

// US-C01 (citoyen, association) et US-G01 (compte groupe école / entreprise).
export default function Inscription() {
  const navigate = useNavigate()
  const [typeCompte, setTypeCompte] = useState<TypeCompte>('citoyen')
  const [nom, setNom] = useState('')
  const [typeStructure, setTypeStructure] = useState<TypeStructure | ''>('')
  const [nomReferent, setNomReferent] = useState('')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  const verification = verifierMotDePasse(motDePasse)
  const groupe = typeCompte === 'groupe'

  async function creerCompte(e: FormEvent) {
    e.preventDefault()
    setErreur(null)
    if (nom.trim().length < 2) return setErreur('Indiquez un nom (2 caractères minimum).')
    if (groupe && !typeStructure) return setErreur('Indiquez s’il s’agit d’une école ou d’une entreprise.')
    if (groupe && nomReferent.trim().length < 2) return setErreur('Indiquez le nom du référent.')
    if (!emailValide(email)) return setErreur('Adresse email invalide.')
    if (!verification.valide) return setErreur(`Mot de passe trop faible : il faut ${verification.erreurs.join(', ')}.`)

    setEnvoi(true)
    try {
      await creerCompteLocal({
        nom,
        email,
        motDePasse,
        role: typeCompte,
        ...(groupe && typeStructure ? { typeStructure, nomReferent } : {}),
      })
      navigate('/', { replace: true })
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err.message : 'Une erreur est survenue. Réessayez.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section>
      <Titre>Créer un compte</Titre>
      <form onSubmit={creerCompte} noValidate className="space-y-4">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-800">Je crée un compte</legend>
          <Choix nom="typeCompte" options={TYPES} valeur={typeCompte} onChange={setTypeCompte} />
          {typeCompte === 'association' && (
            <p className="mt-2 text-xs text-slate-600">
              Un administrateur BAP devra valider votre compte avant que vous puissiez publier des actions.
            </p>
          )}
          {groupe && (
            <p className="mt-2 text-xs text-slate-600">
              Compte géré par un référent. Seul le nombre de participants sera demandé, jamais leurs noms.
            </p>
          )}
        </fieldset>

        <Champ
          label={LIBELLE_NOM[typeCompte]}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          autoComplete={typeCompte === 'citoyen' ? 'nickname' : 'organization'}
          maxLength={80}
          required
        />

        {groupe && (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-800">Type de structure</legend>
              <Choix<TypeStructure>
                nom="typeStructure"
                options={[
                  ['ecole', 'École'],
                  ['entreprise', 'Entreprise'],
                ]}
                valeur={typeStructure}
                onChange={setTypeStructure}
              />
            </fieldset>
            <Champ
              label="Nom du référent"
              value={nomReferent}
              onChange={(e) => setNomReferent(e.target.value)}
              autoComplete="name"
              maxLength={80}
              required
            />
          </>
        )}

        <Champ
          label={groupe ? 'Email du référent' : 'Email'}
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
        <Link to="/connexion" className="inline-block min-h-11 content-center font-semibold text-sky-700 underline">
          Se connecter
        </Link>
      </p>
    </section>
  )
}
