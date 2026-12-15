import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, Titre } from '../components/ui'
import { mesInscriptions, type MonInscription } from '../lib/api'
import { dateEtHeure } from '../lib/dates'
import { totalPoints } from '../lib/points'

export default function MonProfil() {
  const { profil } = useAuth()
  const [inscriptions, setInscriptions] = useState<MonInscription[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    if (!profil) return
    mesInscriptions(profil.id).then(setInscriptions, () => setErreur('Impossible de charger vos inscriptions.'))
  }, [profil])

  if (!profil) return <Chargement />

  return (
    <section>
      <Titre>Bonjour {profil.nom}</Titre>

      <div className="mb-6 rounded-xl bg-sky-900 p-4 text-white">
        <p className="text-sm text-sky-100">Mes points</p>
        <p className="text-4xl font-bold" data-testid="total-points">
          {inscriptions ? totalPoints(inscriptions) : '…'}
        </p>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-slate-900">Mes inscriptions</h2>
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      {!erreur && !inscriptions && <Chargement />}
      {inscriptions?.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-600">
          Vous n’êtes inscrit à aucune action pour l’instant.
        </p>
      )}
      <ul className="space-y-3">
        {inscriptions?.map((i) => (
          <li key={i.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="font-semibold text-slate-900">{i.action.titre}</p>
            <p className="text-sm text-slate-600">
              {dateEtHeure(i.action.date)} · {i.action.lieu}
            </p>
            <p className="mt-1 text-sm">
              {i.presence_validee ? (
                <span className="font-medium text-emerald-700">Présence validée · +{i.points_gagnes} pts</span>
              ) : (
                <span className="text-slate-600">Présence à valider</span>
              )}
              {i.nb_participants > 1 && <span className="text-slate-600"> · {i.nb_participants} participants</span>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
