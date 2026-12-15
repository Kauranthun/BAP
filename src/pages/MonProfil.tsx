import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, Titre } from '../components/ui'
import { mesInscriptions, type MonInscription } from '../lib/api'
import { dateCourte } from '../lib/dates'
import { historiquePoints, POINTS_PAR_NIVEAU, progression, totalPoints } from '../lib/points'

// US-C02 : après connexion, points et inscriptions visibles (la liste détaillée est sur /inscriptions, US-C27).
// US-C08 : total des points et historique des participations validées.
// US-C09 : niveau et progression vers le niveau suivant (barème TECH-04).
export default function MonProfil() {
  const { profil } = useAuth()
  const [inscriptions, setInscriptions] = useState<MonInscription[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    if (!profil) return
    mesInscriptions(profil.id).then(setInscriptions, () => setErreur('Impossible de charger vos inscriptions.'))
  }, [profil])

  if (!profil) return <Chargement />
  const aVenir = inscriptions?.filter((i) => !i.action.terminee).length ?? 0
  const historique = inscriptions ? historiquePoints(inscriptions) : []
  const total = inscriptions ? totalPoints(inscriptions) : 0
  const prog = progression(total)

  return (
    <section className="space-y-4">
      <Titre>Bonjour {profil.nom}</Titre>

      {profil.role === 'groupe' && (
        <dl className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
          <div className="flex justify-between gap-3 py-1">
            <dt className="text-slate-600">Type</dt>
            <dd className="font-medium text-slate-900">{profil.type_structure === 'ecole' ? 'École' : 'Entreprise'}</dd>
          </div>
          <div className="flex justify-between gap-3 py-1">
            <dt className="text-slate-600">Référent</dt>
            <dd className="font-medium text-slate-900">{profil.nom_referent}</dd>
          </div>
        </dl>
      )}

      <div className="rounded-xl bg-sky-900 p-4 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-sky-100">Mes points</p>
            <p className="text-4xl font-bold" data-testid="total-points">
              {inscriptions ? total : '…'}
            </p>
          </div>
          {inscriptions && (
            <p className="rounded-full bg-white px-3 py-1 text-sm font-bold text-sky-900" data-testid="niveau">
              Niveau {prog.niveau}
            </p>
          )}
        </div>
        {inscriptions && (
          <div className="mt-3">
            <div
              role="progressbar"
              aria-label={`Progression vers le niveau ${prog.niveau + 1}`}
              aria-valuemin={0}
              aria-valuemax={POINTS_PAR_NIVEAU}
              aria-valuenow={prog.acquis}
              className="h-3 overflow-hidden rounded-full bg-sky-950/60"
            >
              <div className="h-full rounded-full bg-emerald-400" style={{ width: `${prog.pourcentage}%` }} />
            </div>
            <p className="mt-1 text-sm text-sky-100">
              {prog.acquis} / {POINTS_PAR_NIVEAU} · encore {prog.restants} point{prog.restants > 1 ? 's' : ''} avant le niveau {prog.niveau + 1}
            </p>
          </div>
        )}
        {inscriptions && (
          <p className="mt-1 text-sm text-sky-100">
            {historique.length} participation{historique.length > 1 ? 's' : ''} validée{historique.length > 1 ? 's' : ''}
          </p>
        )}
      </div>

      {inscriptions && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Historique des points</h2>
          {historique.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-600">
              Aucun point pour l’instant : participez à une action et saisissez le code de présence le jour J.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {historique.map((i) => (
                <li key={i.id}>
                  <Link to={`/actions/${i.action.id}`} className="flex items-center justify-between gap-3 p-3 hover:bg-slate-50">
                    <span className="min-w-0">
                      <span className="block font-medium break-words text-slate-900">{i.action.titre}</span>
                      <span className="block text-sm text-slate-600">{dateCourte(i.action.date)}</span>
                    </span>
                    <span className="shrink-0 font-bold text-emerald-700">+{i.points_gagnes} pts</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      {inscriptions && (
        <Link
          to="/inscriptions"
          className="flex min-h-12 items-center justify-between rounded-lg border border-slate-200 bg-white p-4 hover:border-sky-400"
        >
          <span className="font-semibold text-slate-900">Mes inscriptions</span>
          <span className="text-sm text-slate-600">
            {inscriptions.length} au total · {aVenir} à venir →
          </span>
        </Link>
      )}
    </section>
  )
}
