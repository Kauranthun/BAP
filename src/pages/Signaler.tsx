import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/contexte'
import { Alerte, Bouton, Champ, Titre, ZoneTexte } from '../components/ui'
import { ErreurApi, mesSignalements, signaler, type Signalement } from '../lib/api'
import { dateEtHeure } from '../lib/dates'
import { NIVEAUX_POLLUTION, verifierSignalement, type SaisieSignalement } from '../lib/validationSignalement'

const VIDE: SaisieSignalement = { lieu: '', description: '', niveau: '' }
const COULEUR = { faible: 'bg-yellow-100 text-yellow-900', moyen: 'bg-orange-100 text-orange-900', fort: 'bg-red-100 text-red-900' }

// US-C28 : citoyen ou groupe signale une zone de déchets (lieu, description, niveau de pollution).
export default function Signaler() {
  const { session } = useAuth()
  const uid = session?.uid
  const [saisie, setSaisie] = useState<SaisieSignalement>(VIDE)
  const [erreurs, setErreurs] = useState<string[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [miens, setMiens] = useState<Signalement[] | null>(null)

  useEffect(() => {
    if (!uid) return
    mesSignalements(uid).then(setMiens, () => setMiens([]))
  }, [uid])

  async function envoyer(e: FormEvent) {
    e.preventDefault()
    if (!uid) return
    setMessage(null)
    const probleme = verifierSignalement(saisie)
    setErreurs(probleme)
    if (probleme.length > 0 || !saisie.niveau) return
    setEnvoi(true)
    try {
      await signaler(uid, { lieu: saisie.lieu, description: saisie.description, niveau: saisie.niveau })
      setMiens(await mesSignalements(uid))
      setSaisie(VIDE)
      setMessage('Merci ! Votre signalement a été transmis aux associations.')
    } catch (err) {
      setErreurs([err instanceof ErreurApi ? err.message : 'Une erreur est survenue. Réessayez.'])
    }
    setEnvoi(false)
  }

  return (
    <section className="space-y-6">
      <div>
        <Titre>Signaler une zone de déchets</Titre>
        <p className="-mt-2 text-sm text-slate-600">Les associations s’en servent pour organiser les prochaines actions.</p>
      </div>

      <form noValidate onSubmit={envoyer} className="space-y-4">
        {message && <Alerte type="succes">{message}</Alerte>}
        <Champ
          label="Lieu"
          value={saisie.lieu}
          onChange={(e) => setSaisie({ ...saisie, lieu: e.target.value })}
          placeholder="Ex. : plage du Minou, côté parking"
          maxLength={120}
        />
        <ZoneTexte
          label="Description"
          value={saisie.description}
          onChange={(e) => setSaisie({ ...saisie, description: e.target.value })}
          placeholder="Type de déchets, quantité, accès…"
          maxLength={1000}
        />
        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-slate-800">Niveau de pollution</legend>
          <div className="grid grid-cols-3 gap-2">
            {NIVEAUX_POLLUTION.map((n) => (
              <label
                key={n.valeur}
                className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-lg border p-2 text-center text-sm font-semibold has-[:checked]:border-sky-700 has-[:checked]:ring-3 has-[:checked]:ring-sky-600 ${COULEUR[n.valeur]}`}
              >
                <input
                  type="radio"
                  name="niveau"
                  value={n.valeur}
                  checked={saisie.niveau === n.valeur}
                  onChange={() => setSaisie({ ...saisie, niveau: n.valeur })}
                  className="sr-only"
                />
                {n.libelle}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {NIVEAUX_POLLUTION.find((n) => n.valeur === saisie.niveau)?.aide ?? 'Faible, moyen ou fort.'}
          </p>
        </fieldset>
        {erreurs.length > 0 && (
          <Alerte type="erreur">
            {erreurs.map((e) => (
              <span key={e} className="block">
                {e}
              </span>
            ))}
          </Alerte>
        )}
        <Bouton type="submit" disabled={envoi}>
          {envoi ? 'Envoi…' : 'Envoyer le signalement'}
        </Bouton>
      </form>

      {miens && miens.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Mes signalements</h2>
          <ul className="space-y-2">
            {miens.map((s) => (
              <li key={s.id} className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 font-semibold break-words text-slate-900">{s.lieu}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      s.statut === 'traite' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {s.statut === 'traite' ? 'Traité' : 'Nouveau'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {dateEtHeure(s.date)} · pollution {s.niveau_pollution}
                </p>
                <p className="mt-1 text-sm break-words text-slate-800">{s.description}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
