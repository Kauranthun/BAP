import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement } from '../components/ui'
import { detailAction } from '../lib/api'
import { dateCourte, heure } from '../lib/dates'
import { libellePlaces } from '../lib/places'
import type { DetailAction as Detail } from '../lib/types'

function Info({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className="border-t border-slate-200 py-3">
      <dt className="text-sm font-medium text-slate-500">{titre}</dt>
      <dd className="mt-1 text-base text-slate-900">{children}</dd>
    </div>
  )
}

// US-C04 : détail d'une action (RDV, horaires, matériel).
export default function DetailAction() {
  const { id = '' } = useParams()
  const { session } = useAuth()
  const uid = session?.uid
  const [action, setAction] = useState<Detail | null | undefined>(undefined)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    if (!uid) return
    detailAction(uid, id).then(setAction, () => setErreur(true))
  }, [uid, id])

  const retour = (
    <Link to="/actions" className="mb-4 inline-block min-h-11 content-center text-sm font-semibold text-sky-700">
      ← Toutes les actions
    </Link>
  )

  if (erreur) return <Alerte type="erreur">Impossible de charger l’action.</Alerte>
  if (action === undefined) return <Chargement />
  if (action === null)
    return (
      <section>
        {retour}
        <Alerte type="info">Cette action n’existe pas ou plus.</Alerte>
      </section>
    )

  return (
    <section>
      {retour}
      <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">{dateCourte(action.date)}</p>
      <h1 className="mt-1 text-2xl font-bold leading-tight text-sky-900">{action.titre}</h1>
      {action.terminee && <p className="mt-2 text-sm font-medium text-slate-600">Action terminée</p>}

      <dl className="mt-4">
        <Info titre="Horaire">Début à {heure(action.date)}</Info>
        <Info titre="Lieu">{action.lieu}</Info>
        <Info titre="Point de rendez-vous">{action.point_rdv}</Info>
        <Info titre="Matériel">{action.materiel || 'Aucun matériel particulier à prévoir.'}</Info>
        <Info titre="Places">
          {libellePlaces(action.places_restantes)} sur {action.nb_places}
        </Info>
      </dl>
    </section>
  )
}
