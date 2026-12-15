import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Bouton, Champ, Chargement, Titre, ZoneTexte } from '../components/ui'
import { creerAction, ErreurApi } from '../lib/api'
import { aujourdhuiParis } from '../lib/dates'
import { verifierAction, type SaisieAction } from '../lib/validationAction'

const VIDE: SaisieAction = { titre: '', date: '', heure: '09:30', lieu: '', point_rdv: '', materiel: '', nb_places: '20' }

// US-A01 : formulaire de création d'action (association validée uniquement).
export default function NouvelleAction() {
  const { profil } = useAuth()
  const navigate = useNavigate()
  const [saisie, setSaisie] = useState<SaisieAction>(VIDE)
  const [erreurs, setErreurs] = useState<string[]>([])
  const [envoi, setEnvoi] = useState(false)

  if (!profil) return <Chargement />
  if (!profil.association_validee) {
    return (
      <section className="space-y-4">
        <Titre>Nouvelle action</Titre>
        <Alerte type="info">
          Votre compte association doit être validé par un administrateur BAP avant de publier une action.
        </Alerte>
        <Link to="/association" className="block text-center font-semibold text-sky-700 underline">
          Retour à mes actions
        </Link>
      </section>
    )
  }

  const champ = (nom: keyof SaisieAction) => ({
    value: saisie[nom],
    onChange: (e: { target: { value: string } }) => setSaisie({ ...saisie, [nom]: e.target.value }),
  })

  async function publier(e: FormEvent) {
    e.preventDefault()
    const invalides = verifierAction(saisie)
    setErreurs(invalides)
    if (invalides.length > 0 || !profil) return
    setEnvoi(true)
    try {
      await creerAction(profil.id, saisie)
      navigate('/association', { replace: true, state: { message: 'Action publiée : elle est visible par les bénévoles.' } })
    } catch (err) {
      setErreurs([err instanceof ErreurApi ? err.message : 'Une erreur est survenue. Réessayez.'])
      setEnvoi(false)
    }
  }

  return (
    <section>
      <Titre>Nouvelle action</Titre>
      <form onSubmit={publier} noValidate className="space-y-4">
        <Champ label="Titre" {...champ('titre')} maxLength={120} required />
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Date" type="date" min={aujourdhuiParis()} {...champ('date')} required />
          <Champ label="Heure de début" type="time" {...champ('heure')} required />
        </div>
        <Champ label="Lieu (commune, plage…)" {...champ('lieu')} maxLength={120} required />
        <Champ label="Point de rendez-vous" {...champ('point_rdv')} maxLength={200} required />
        <ZoneTexte label="Matériel" aide="Facultatif : ce qui est fourni, ce qu’il faut prévoir." {...champ('materiel')} maxLength={500} />
        <Champ label="Nombre de places" type="number" inputMode="numeric" min={1} max={500} {...champ('nb_places')} required />
        {erreurs.length > 0 && (
          <Alerte type="erreur">
            {erreurs.map((m) => (
              <span key={m} className="block">
                {m}
              </span>
            ))}
          </Alerte>
        )}
        <Bouton type="submit" disabled={envoi}>
          {envoi ? 'Publication…' : 'Publier l’action'}
        </Bouton>
      </form>
      <Link to="/association" className="mt-4 block min-h-11 content-center text-center text-sm font-semibold text-sky-700 underline">
        Annuler
      </Link>
    </section>
  )
}
