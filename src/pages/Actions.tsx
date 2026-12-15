import { useEffect, useState } from 'react'
import { Alerte, Chargement, Titre } from '../components/ui'
import { dateCourte, heure } from '../lib/dates'
import { libellePlaces } from '../lib/places'
import { supabase } from '../lib/supabase'
import type { ActionAVenir } from '../lib/types'

// US-C03 : actions à venir, triées par date, avec les places restantes.
export default function Actions() {
  const [actions, setActions] = useState<ActionAVenir[] | null>(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    supabase
      .from('actions_a_venir')
      .select('id, association_id, titre, date, lieu, point_rdv, materiel, nb_places, places_restantes')
      .order('date')
      .order('titre')
      .then(({ data, error }) => (error ? setErreur(true) : setActions(data)))
  }, [])

  return (
    <section>
      <Titre>Actions à venir</Titre>
      {erreur && <Alerte type="erreur">Impossible de charger les actions. Vérifiez votre connexion.</Alerte>}
      {!erreur && !actions && <Chargement />}
      {actions?.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-600">
          Aucune action prévue pour le moment.
        </p>
      )}
      <ul className="space-y-3">
        {actions?.map((a) => {
          const complet = a.places_restantes <= 0
          return (
            <li key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">
                {dateCourte(a.date)} · {heure(a.date)}
              </p>
              <h2 className="mt-1 text-lg font-semibold leading-snug text-slate-900">{a.titre}</h2>
              <p className="mt-1 text-slate-700">{a.lieu}</p>
              <p
                className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                  complet ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {libellePlaces(a.places_restantes)}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
