import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, Titre } from '../components/ui'
import { mesInscriptions, type MonInscription } from '../lib/api'
import { totalPoints } from '../lib/points'

// US-C02 : après connexion, points et inscriptions visibles (la liste détaillée est sur /inscriptions, US-C27).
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
        <p className="text-sm text-sky-100">Mes points</p>
        <p className="text-4xl font-bold" data-testid="total-points">
          {inscriptions ? totalPoints(inscriptions) : '…'}
        </p>
      </div>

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
