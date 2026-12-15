import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../auth/contexte'
import { Alerte, Bouton, Chargement, Champ } from '../components/ui'
import { detailAction, ErreurApi, seDesinscrire, sInscrire, validerPresence, validerPresenceGroupe } from '../lib/api'
import { dateCourte, heure } from '../lib/dates'
import { verifierParticipants } from '../lib/participants'
import { libellePlaces } from '../lib/places'
import type { DetailAction as Detail } from '../lib/types'

function Info({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className="border-t border-slate-200 py-3">
      <dt className="text-sm font-medium text-slate-500">{titre}</dt>
      <dd className="mt-1 text-base text-slate-900">{children}</dd>
    </div>
  )
}

// US-C04 : détail d'une action (RDV, horaires, matériel).
export default function DetailAction() {
  const { id = '' } = useParams()
  const { session, profil } = useAuth()
  const uid = session?.uid
  // Tout l'état est lié à l'id demandé : on n'affiche jamais l'action précédente (navigation entre détails).
  const [charge, setCharge] = useState<{ id: string; action: Detail | null } | null>(null)
  const [erreur, setErreur] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const [message, setMessage] = useState<{ id: string; type: 'succes' | 'erreur'; texte: string } | null>(null)
  const [confirmerDesinscription, setConfirmerDesinscription] = useState(false)
  const [participants, setParticipants] = useState('')
  const [erreurParticipants, setErreurParticipants] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [presents, setPresents] = useState('')

  useEffect(() => {
    if (!uid) return
    detailAction(uid, id).then((a) => setCharge({ id, action: a }), () => setErreur(true))
  }, [uid, id])

  async function executer(operation: () => Promise<void>, succes: string) {
    if (!uid) return
    setEnvoi(true)
    setMessage(null)
    setConfirmerDesinscription(false)
    let resultat: { type: 'succes' | 'erreur'; texte: string }
    try {
      await operation()
      resultat = { type: 'succes', texte: succes }
    } catch (e) {
      resultat = { type: 'erreur', texte: e instanceof ErreurApi ? e.message : 'Une erreur est survenue. Réessayez.' }
    }
    // Recharge le détail AVANT d'afficher le message : places et statut sont à jour en même temps.
    const aJour = await detailAction(uid, id)
    setCharge({ id, action: aJour })
    setMessage({ id, ...resultat })
    setEnvoi(false)
  }

  const retour = (
    <Link to="/actions" className="mb-4 inline-block min-h-11 content-center text-sm font-semibold text-sky-700">
      ← Toutes les actions
    </Link>
  )

  if (erreur) return <Alerte type="erreur">Impossible de charger l’action.</Alerte>
  if (!charge || charge.id !== id) return <Chargement />
  const { action } = charge
  if (action === null)
    return (
      <section>
        {retour}
        <Alerte type="info">Cette action n’existe pas ou plus.</Alerte>
      </section>
    )

  return (
    <section>
      {retour}
      <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">{dateCourte(action.date)}</p>
      <h1 className="mt-1 text-2xl font-bold leading-tight text-sky-900">{action.titre}</h1>
      {action.terminee && <p className="mt-2 text-sm font-medium text-slate-600">Action terminée</p>}

      <dl className="mt-4">
        <Info titre="Horaire">Début à {heure(action.date)}</Info>
        <Info titre="Lieu">{action.lieu}</Info>
        <Info titre="Point de rendez-vous">{action.point_rdv}</Info>
        <Info titre="Matériel">{action.materiel || 'Aucun matériel particulier à prévoir.'}</Info>
        <Info titre="Places">
          {libellePlaces(action.places_restantes)} sur {action.nb_places}
        </Info>
      </dl>

      <div className="mt-4 space-y-3">
        {message?.id === id && <Alerte type={message.type}>{message.texte}</Alerte>}
        {action.mon_inscription_id ? (
          <>
            <p className="rounded-lg bg-emerald-50 p-3 text-center font-semibold text-emerald-800">
              {action.ma_presence_validee
                ? `✓ Présence validée${action.mes_points > 0 ? ` · +${action.mes_points} points` : ''}`
                : '✓ Vous êtes inscrit'}
              {action.mes_participants && action.mes_participants > 1 ? ` (${action.mes_participants} participants)` : ''}
            </p>
            {/* US-C07 : saisie du code de présence, le jour J seulement, par le citoyen inscrit. */}
            {profil?.role === 'citoyen' && !action.ma_presence_validee && action.jour_j && (
              <form
                noValidate
                className="space-y-3 rounded-lg border border-sky-200 bg-white p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  executer(() => validerPresence(uid!, action.id, code), 'Présence validée, merci pour votre participation !')
                }}
              >
                <Champ
                  label="Code de présence"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={12}
                  aide="Donné par l’association sur place, aujourd’hui seulement."
                />
                <Bouton type="submit" disabled={envoi}>
                  {envoi ? 'Validation…' : 'Valider ma présence'}
                </Bouton>
              </form>
            )}
            {/* US-G03 : le référent valide la présence du groupe (code + nombre de présents). */}
            {profil?.role === 'groupe' && !action.ma_presence_validee && action.jour_j && (
              <form
                noValidate
                className="space-y-3 rounded-lg border border-sky-200 bg-white p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  executer(
                    () => validerPresenceGroupe(uid!, action.id, code, Number(presents)).then(() => undefined),
                    'Présence du groupe validée, merci pour votre participation !',
                  )
                }}
              >
                <Champ
                  label="Code de présence"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={12}
                  aide="Donné par l’association sur place, aujourd’hui seulement."
                />
                <Champ
                  label="Nombre de présents"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={presents}
                  onChange={(e) => setPresents(e.target.value)}
                  aide={`${action.mes_participants} inscrits : les points comptent au plus ${action.mes_participants} présents.`}
                />
                <Bouton type="submit" disabled={envoi}>
                  {envoi ? 'Validation…' : 'Valider la présence du groupe'}
                </Bouton>
              </form>
            )}
            {(profil?.role === 'citoyen' || profil?.role === 'groupe') &&
              !action.ma_presence_validee &&
              !action.jour_j &&
              !action.terminee && (
              <p className="text-center text-sm text-slate-600">
                Le jour de l’action, saisissez ici le code donné par l’association pour valider votre présence.
              </p>
            )}
            {!action.terminee && !action.ma_presence_validee && (
              <Bouton
                variante="secondaire"
                disabled={envoi}
                className={confirmerDesinscription ? 'border-red-300 text-red-700' : ''}
                onClick={() =>
                  confirmerDesinscription
                    ? executer(() => seDesinscrire(uid!, action.mon_inscription_id!), 'Désinscription faite : votre place est libérée.')
                    : setConfirmerDesinscription(true)
                }
              >
                {confirmerDesinscription ? 'Confirmer la désinscription' : 'Me désinscrire'}
              </Bouton>
            )}
          </>
        ) : action.terminee ? null : profil?.role === 'citoyen' ? (
          action.places_restantes > 0 ? (
            <Bouton
              disabled={envoi}
              onClick={() => executer(() => sInscrire(uid!, action.id), 'Inscription confirmée, à bientôt sur le terrain !')}
            >
              {envoi ? 'Inscription…' : 'Je m’inscris'}
            </Bouton>
          ) : (
            <Bouton disabled>Complet</Bouton>
          )
        ) : profil?.role === 'groupe' ? (
          action.places_restantes > 0 ? (
            // US-G02 : le référent indique seulement le NOMBRE de participants (jamais de noms).
            <form
              noValidate
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                const probleme = verifierParticipants(participants, action.places_restantes)
                setErreurParticipants(probleme)
                if (probleme) return
                const n = Number(participants)
                executer(() => sInscrire(uid!, action.id, n), `Groupe inscrit : ${n} place${n > 1 ? 's' : ''} réservée${n > 1 ? 's' : ''}.`)
              }}
            >
              <Champ
                label="Nombre de participants"
                type="number"
                inputMode="numeric"
                min={1}
                max={action.places_restantes}
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                aide={`Seul le nombre est demandé, jamais les noms. ${action.places_restantes} au maximum.`}
                aria-invalid={erreurParticipants ? true : undefined}
              />
              {erreurParticipants && <Alerte type="erreur">{erreurParticipants}</Alerte>}
              <Bouton type="submit" disabled={envoi}>
                {envoi ? 'Inscription…' : 'Inscrire le groupe'}
              </Bouton>
            </form>
          ) : (
            <Bouton disabled>Complet</Bouton>
          )
        ) : null}
      </div>
    </section>
  )
}
