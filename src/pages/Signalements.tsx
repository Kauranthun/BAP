import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, Titre } from '../components/ui'
import { ErreurApi, listerSignalements, marquerTraite, type Signalement } from '../lib/api'
import { dateEtHeure } from '../lib/dates'

const NIVEAU = {
  faible: { libelle: 'Faible', classe: 'bg-yellow-100 text-yellow-900' },
  moyen: { libelle: 'Moyen', classe: 'bg-orange-100 text-orange-900' },
  fort: { libelle: 'Fort', classe: 'bg-red-100 text-red-900' },
}

// US-A06 : l'association consulte les signalements (du plus récent au plus ancien) et les marque « traités ».
export default function Signalements() {
  const { session } = useAuth()
  const uid = session?.uid
  const [liste, setListe] = useState<Signalement[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)

  useEffect(() => {
    if (!uid) return
    listerSignalements(uid).then(setListe, () => setErreur('Impossible de charger les signalements.'))
  }, [uid])

  async function traiter(id: string) {
    if (!uid) return
    setEnCours(id)
    setErreur(null)
    try {
      await marquerTraite(uid, id)
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Une erreur est survenue. Réessayez.')
    }
    setListe(await listerSignalements(uid))
    setEnCours(null)
  }

  const nouveaux = liste?.filter((s) => s.statut === 'nouveau').length ?? 0

  return (
    <section className="space-y-4">
      <Titre>Signalements</Titre>
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      {!erreur && !liste && <Chargement />}
      {liste && (
        <p className="text-sm text-slate-600">
          {liste.length === 0
            ? 'Aucun signalement pour l’instant.'
            : `${liste.length} signalement${liste.length > 1 ? 's' : ''} · ${nouveaux} à traiter`}
        </p>
      )}
      <ul className="space-y-3">
        {liste?.map((s) => (
          <li
            key={s.id}
            className={`rounded-lg border p-3 ${s.statut === 'traite' ? 'border-slate-200 bg-slate-100' : 'border-slate-200 bg-white'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 font-semibold break-words text-slate-900">{s.lieu}</p>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${NIVEAU[s.niveau_pollution].classe}`}>
                {NIVEAU[s.niveau_pollution].libelle}
              </span>
            </div>
            <p className="text-sm text-slate-600">{dateEtHeure(s.date)}</p>
            <p className="mt-1 text-sm break-words text-slate-800">{s.description}</p>
            {s.statut === 'traite' ? (
              <p className="mt-2 text-sm font-semibold text-emerald-700">✓ Traité</p>
            ) : (
              <button
                type="button"
                disabled={enCours !== null}
                onClick={() => traiter(s.id)}
                className="mt-2 min-h-11 w-full rounded-lg border border-sky-700 px-3 text-sm font-semibold text-sky-800 hover:bg-sky-50 disabled:border-slate-300 disabled:text-slate-400"
              >
                {enCours === s.id ? 'Enregistrement…' : 'Marquer « traité »'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
