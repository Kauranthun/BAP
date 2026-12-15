import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, Titre } from '../components/ui'
import { dateEtHeure } from '../lib/dates'
import { supabase } from '../lib/supabase'

interface ActionAsso {
  id: string
  titre: string
  date: string
  lieu: string
  nb_places: number
}

export default function EspaceAssociation() {
  const { profil } = useAuth()
  const [actions, setActions] = useState<ActionAsso[] | null>(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    if (!profil) return
    supabase
      .from('actions')
      .select('id, titre, date, lieu, nb_places')
      .eq('association_id', profil.id)
      .order('date')
      .then(({ data, error }) => (error ? setErreur(true) : setActions(data)))
  }, [profil])

  if (!profil) return <Chargement />

  return (
    <section className="space-y-4">
      <Titre>{profil.nom}</Titre>
      {profil.association_validee ? (
        <Alerte type="succes">Compte association validé : vous pouvez publier des actions.</Alerte>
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
          <li key={a.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="font-semibold text-slate-900">{a.titre}</p>
            <p className="text-sm text-slate-600">
              {dateEtHeure(a.date)} · {a.lieu} · {a.nb_places} places
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
