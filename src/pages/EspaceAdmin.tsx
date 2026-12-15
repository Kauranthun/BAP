import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/contexte'
import { Alerte, Chargement, Titre } from '../components/ui'
import { ErreurApi, listerAssociations, validerAssociation, type AssociationResume } from '../lib/api'

// US-ADM01 : l'administrateur valide les comptes associations (en attente affichées en premier).
export default function EspaceAdmin() {
  const [associations, setAssociations] = useState<AssociationResume[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [message, setMessage] = useState<{ type: 'succes' | 'erreur'; texte: string } | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)
  const { session } = useAuth()
  const uid = session?.uid

  const charger = useCallback((id: string) => listerAssociations(id), [])

  useEffect(() => {
    if (!uid) return
    charger(uid).then(setAssociations, () => setErreur(true))
  }, [uid, charger])

  async function valider(a: AssociationResume) {
    if (!uid) return
    setEnCours(a.id)
    setMessage(null)
    let resultat: { type: 'succes' | 'erreur'; texte: string }
    try {
      await validerAssociation(uid, a.id)
      resultat = { type: 'succes', texte: `« ${a.nom} » est validée : elle peut publier des actions.` }
    } catch (e) {
      resultat = { type: 'erreur', texte: e instanceof ErreurApi ? e.message : 'Une erreur est survenue. Réessayez.' }
    }
    // Liste rechargée AVANT le message : statut et compteur sont à jour en même temps.
    setAssociations(await charger(uid))
    setMessage(resultat)
    setEnCours(null)
  }

  const enAttente = associations?.filter((a) => !a.association_validee).length ?? 0

  return (
    <section className="space-y-4">
      <Titre>Associations</Titre>
      {erreur && <Alerte type="erreur">Impossible de charger les associations.</Alerte>}
      {!erreur && !associations && <Chargement />}
      {message && <Alerte type={message.type}>{message.texte}</Alerte>}
      {associations && (
        <p className="text-sm text-slate-600">
          {enAttente === 0 ? 'Aucune association en attente.' : `${enAttente} en attente de validation.`}
        </p>
      )}
      {associations?.length === 0 && <p className="text-slate-600">Aucune association inscrite.</p>}
      <ul className="space-y-3">
        {associations?.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
            <span className="min-w-0 font-medium break-words text-slate-900">{a.nom}</span>
            {a.association_validee ? (
              <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
                Validée
              </span>
            ) : (
              <button
                type="button"
                disabled={enCours !== null}
                onClick={() => valider(a)}
                className="min-h-11 shrink-0 rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:bg-slate-400"
              >
                {enCours === a.id ? 'Validation…' : 'Valider'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
