import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, LienBouton, Titre } from '../components/ui'
import { actionsDeLAssociation, type ActionAssociation } from '../lib/api'
import { dateEtHeure } from '../lib/dates'

export default function EspaceAssociation() {
  const { profil } = useAuth()
  const [actions, setActions] = useState<ActionAssociation[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const message = (useLocation().state as { message?: string } | null)?.message

  useEffect(() => {
    if (!profil) return
    actionsDeLAssociation(profil.id).then(setActions, () => setErreur(true))
  }, [profil])

  if (!profil) return <Chargement />

  return (
    <section className="space-y-4">
      <Titre>{profil.nom}</Titre>
      {message && <Alerte type="succes">{message}</Alerte>}
      {profil.association_validee ? (
        <LienBouton to="/association/nouvelle">+ Publier une action</LienBouton>
      ) : (
        <Alerte type="info">
          Compte en attente de validation par un administrateur BAP. Vous ne pouvez pas encore publier d’action.
        </Alerte>
      )}

      <h2 className="text-lg font-semibold text-slate-900">Mes actions</h2>
      {erreur && <Alerte type="erreur">Impossible de charger vos actions.</Alerte>}
      {!erreur && !actions && <Chargement />}
      {actions?.length === 0 && <p className="text-slate-600">Aucune action publiée.</p>}
      <ul className="space-y-3">
        {actions?.map((a) => (
          <li key={a.id}>
            <Link
              to={`/association/actions/${a.id}`}
              className="block rounded-lg border border-slate-200 bg-white p-3 hover:border-sky-400"
            >
              <p className="font-semibold text-slate-900">{a.titre}</p>
              <p className="text-sm text-slate-600">
                {dateEtHeure(a.date)} · {a.lieu} · {a.nb_places} places
              </p>
              <p className="mt-1 text-sm font-medium text-sky-700">Voir les inscrits →</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
