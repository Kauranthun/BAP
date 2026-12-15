import { useEffect, useState } from 'react'
import { Alerte, Chargement, Titre } from '../components/ui'
import { supabase } from '../lib/supabase'

interface AssociationResume {
  id: string
  nom: string
  association_validee: boolean
}

// Écran administrateur : la validation des comptes arrive avec US-ADM01.
export default function EspaceAdmin() {
  const [associations, setAssociations] = useState<AssociationResume[] | null>(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    supabase
      .from('profils')
      .select('id, nom, association_validee')
      .eq('role', 'association')
      .order('nom')
      .then(({ data, error }) => (error ? setErreur(true) : setAssociations(data)))
  }, [])

  return (
    <section className="space-y-4">
      <Titre>Associations</Titre>
      {erreur && <Alerte type="erreur">Impossible de charger les associations.</Alerte>}
      {!erreur && !associations && <Chargement />}
      {associations?.length === 0 && <p className="text-slate-600">Aucune association inscrite.</p>}
      <ul className="space-y-3">
        {associations?.map((a) => (
          <li key={a.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
            <span className="font-medium text-slate-900">{a.nom}</span>
            <span
              className={`rounded-full px-2 py-1 text-xs font-semibold ${
                a.association_validee ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {a.association_validee ? 'Validée' : 'En attente'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
