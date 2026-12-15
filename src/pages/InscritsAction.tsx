import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement } from '../components/ui'
import { codePresence, detailAction, inscritsAction, type Inscrit } from '../lib/api'
import { dateEtHeure } from '../lib/dates'
import type { DetailAction } from '../lib/types'

const TYPE: Record<string, string> = { ecole: 'École', entreprise: 'Entreprise' }

// US-A02 : l'association voit les inscrits d'une de ses actions (groupes compris).
// US-A03 : elle y obtient aussi le code de présence à communiquer le jour de l'action.
export default function InscritsAction() {
  const { id = '' } = useParams()
  const { session } = useAuth()
  const uid = session?.uid
  // Les données gardent l'id demandé : on n'affiche jamais celles de l'action précédente.
  const [donnees, setDonnees] = useState<{
    id: string
    action: DetailAction | null
    inscrits: Inscrit[]
    code: string | null
  } | null>(
    null,
  )
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    if (!uid) return
    Promise.all([detailAction(uid, id), inscritsAction(uid, id), codePresence(uid, id)]).then(
      ([action, inscrits, code]) => setDonnees({ id, action, inscrits, code }),
      () => setErreur(true),
    )
  }, [uid, id])

  const retour = (
    <Link to="/association" className="mb-4 inline-block min-h-11 content-center text-sm font-semibold text-sky-700">
      ← Mes actions
    </Link>
  )

  if (erreur) return <Alerte type="erreur">Impossible de charger les inscrits.</Alerte>
  if (!donnees || donnees.id !== id) return <Chargement />
  const { action, inscrits, code } = donnees
  if (!action || action.association_id !== uid)
    return (
      <section>
        {retour}
        <Alerte type="info">
          {action ? 'Cette action n’appartient pas à votre association.' : 'Cette action n’existe pas.'}
        </Alerte>
      </section>
    )

  const participants = inscrits.reduce((t, i) => t + i.nb_participants, 0)
  return (
    <section>
      {retour}
      <h1 className="text-2xl font-bold leading-tight text-sky-900">{action.titre}</h1>
      <p className="mt-1 text-sm text-slate-600">
        {dateEtHeure(action.date)} · {action.lieu}
      </p>

      {code && (
        <div className="mt-4 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50 p-4 text-center">
          <p className="text-sm font-medium text-sky-900">Code de présence</p>
          <p className="mt-1 font-mono text-4xl font-bold tracking-[0.3em] text-sky-900" aria-label={code.split('').join(' ')}>
            {code}
          </p>
          <p className="mt-2 text-xs text-slate-700">
            À communiquer aux participants sur place, le jour de l’action : ils le saisissent pour valider leur présence.
          </p>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-sky-900 p-3 text-white">
          <p className="text-xs text-sky-100">Participants</p>
          <p className="text-2xl font-bold">
            {participants} / {action.nb_places}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-xs text-slate-600">Inscriptions</p>
          <p className="text-2xl font-bold text-slate-900">{inscrits.length}</p>
        </div>
      </div>

      <h2 className="mb-3 mt-6 text-lg font-semibold text-slate-900">Inscrits</h2>
      {inscrits.length === 0 && <p className="text-slate-600">Personne n’est encore inscrit.</p>}
      <ul className="space-y-2">
        {inscrits.map((i) => (
          <li
            key={i.inscription_id}
            className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="min-w-0">
              <p className="font-semibold break-words text-slate-900">{i.nom}</p>
              {i.role === 'groupe' && (
                <p className="text-sm text-slate-600">
                  Groupe · {TYPE[i.type_structure ?? ''] ?? ''} · réf. {i.nom_referent}
                </p>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-800">
              {i.nb_participants} pers.
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
