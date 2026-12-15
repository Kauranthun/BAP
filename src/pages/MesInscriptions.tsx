import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/contexte'
import ListeInscriptions from '../components/ListeInscriptions'
import { Alerte, Chargement, Titre } from '../components/ui'
import { mesInscriptions, type MonInscription } from '../lib/api'

// US-C27 : mes inscriptions (à venir puis passées), filtrées sur l'utilisateur connecté.
export default function MesInscriptions() {
  const { session } = useAuth()
  const uid = session?.uid
  const [inscriptions, setInscriptions] = useState<MonInscription[] | null>(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    if (!uid) return
    mesInscriptions(uid).then(setInscriptions, () => setErreur(true))
  }, [uid])

  if (erreur) return <Alerte type="erreur">Impossible de charger vos inscriptions.</Alerte>
  if (!inscriptions) return <Chargement />

  const aVenir = inscriptions.filter((i) => !i.action.terminee)
  const passees = inscriptions.filter((i) => i.action.terminee).reverse()

  return (
    <section className="space-y-6">
      <Titre>Mes inscriptions</Titre>
      {inscriptions.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-600">
          <p>Vous n’êtes inscrit à aucune action pour l’instant.</p>
          <Link to="/actions" className="mt-2 inline-block min-h-11 content-center font-semibold text-sky-700 underline">
            Voir les actions à venir
          </Link>
        </div>
      )}
      {aVenir.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">À venir ({aVenir.length})</h2>
          <ListeInscriptions inscriptions={aVenir} />
        </div>
      )}
      {passees.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Passées ({passees.length})</h2>
          <ListeInscriptions inscriptions={passees} />
        </div>
      )}
    </section>
  )
}
