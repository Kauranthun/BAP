// Couche d'accès aux données du PoC (remplace supabase-js).
// Comptes : fonctions du schéma auth (rôle « serveur »). Données : toujours via enTantQue → RLS active.
import { base } from './base'
import { codeSql } from './erreursSql'
import { emailValide, verifierMotDePasse } from './motDePasse'
import { enTantQue } from './rls'
import {
  SQL_CODE_PRESENCE,
  SQL_CREER_ACTION,
  SQL_DESINSCRIRE,
  SQL_DETAIL_ACTION,
  SQL_INSCRIRE,
  SQL_INSCRITS_ACTION,
  SQL_LISTER_ASSOCIATIONS,
  SQL_MARQUER_TRAITE,
  SQL_MES_INSCRIPTIONS,
  SQL_MES_SIGNALEMENTS,
  SQL_SIGNALEMENTS,
  SQL_SIGNALER,
  SQL_VALIDER_ASSOCIATION,
  SQL_VALIDER_PRESENCE,
  SQL_VALIDER_PRESENCE_GROUPE,
} from './sql'
import type { SaisieAction } from './validationAction'
import { ecrireSession } from './session'
import type { ActionAVenir, DetailAction, Profil, Role, TypeStructure } from './types'

/** Erreur à afficher telle quelle à l'utilisateur. */
export class ErreurApi extends Error {}

const iso = (d: Date | string) => (d instanceof Date ? d.toISOString() : d)

// ---------------------------------------------------------------------------
// Comptes (US-C01, US-C02)
// ---------------------------------------------------------------------------
export async function creerCompte(saisie: {
  nom: string
  email: string
  motDePasse: string
  role: Extract<Role, 'citoyen' | 'association' | 'groupe'>
  /** Groupe (US-G01) uniquement : jamais de nom d'élève ou de salarié. */
  typeStructure?: TypeStructure
  nomReferent?: string
}): Promise<void> {
  const email = saisie.email.trim().toLowerCase()
  if (saisie.nom.trim().length < 2) throw new ErreurApi('Indiquez un nom (2 caractères minimum).')
  if (saisie.role === 'groupe') {
    if (!saisie.typeStructure) throw new ErreurApi('Indiquez s’il s’agit d’une école ou d’une entreprise.')
    if ((saisie.nomReferent ?? '').trim().length < 2)
      throw new ErreurApi('Indiquez le nom du référent (2 caractères minimum).')
  }
  if (!emailValide(email)) throw new ErreurApi('Adresse email invalide.')
  const verif = verifierMotDePasse(saisie.motDePasse)
  if (!verif.valide) throw new ErreurApi(`Mot de passe trop faible : il faut ${verif.erreurs.join(', ')}.`)

  const db = await base()
  try {
    const { rows } = await db.query<{ id: string }>('select auth.creer_utilisateur($1, $2, $3) as id', [
      email,
      saisie.motDePasse,
      saisie.role === 'groupe'
        ? {
            nom: saisie.nom.trim(),
            role: 'groupe',
            type_structure: saisie.typeStructure,
            nom_referent: saisie.nomReferent?.trim(),
          }
        : { nom: saisie.nom.trim(), role: saisie.role },
    ])
    ecrireSession({ uid: rows[0].id, email })
  } catch (e) {
    const code = codeSql(e)
    if (code === '23505') throw new ErreurApi('Un compte existe déjà avec cet email.')
    if (code === '22023') throw new ErreurApi('Mot de passe refusé : il n’est pas assez sécurisé.')
    if (code === '23514') throw new ErreurApi('Informations du compte incomplètes ou trop longues.')
    throw e
  }
}

export async function connecter(email: string, motDePasse: string): Promise<void> {
  const db = await base()
  const { rows } = await db.query<{ id: string | null }>('select auth.verifier_identifiants($1, $2) as id', [
    email,
    motDePasse,
  ])
  const uid = rows[0]?.id
  if (!uid) throw new ErreurApi('Email ou mot de passe incorrect.')
  ecrireSession({ uid, email: email.trim().toLowerCase() })
}

export function deconnecter(): void {
  ecrireSession(null)
}

// ---------------------------------------------------------------------------
// Données (RLS au nom de l'utilisateur connecté)
// ---------------------------------------------------------------------------
export async function lireProfil(uid: string): Promise<Profil | null> {
  const [profil] = await enTantQue<Profil>(
    await base(),
    uid,
    'select id, nom, role, type_structure, nom_referent, association_validee from public.profils where id = $1',
    [uid],
  )
  return profil ?? null
}

export interface MonInscription {
  id: string
  nb_participants: number
  presence_validee: boolean
  points_gagnes: number
  action: { id: string; titre: string; date: string; lieu: string; terminee: boolean; jour_j: boolean }
}

/** US-C02 / US-C27 : inscriptions de l'utilisateur, par date d'action. */
export async function mesInscriptions(uid: string): Promise<MonInscription[]> {
  const lignes = await enTantQue<{
    id: string
    nb_participants: number
    presence_validee: boolean
    points_gagnes: number
    action_id: string
    titre: string
    date: Date
    lieu: string
    terminee: boolean
    jour_j: boolean
  }>(await base(), uid, SQL_MES_INSCRIPTIONS, [uid])
  return lignes.map((l) => ({
    id: l.id,
    nb_participants: l.nb_participants,
    presence_validee: l.presence_validee,
    points_gagnes: l.points_gagnes,
    action: {
      id: l.action_id,
      titre: l.titre,
      date: iso(l.date),
      lieu: l.lieu,
      terminee: l.terminee,
      jour_j: l.jour_j,
    },
  }))
}

/** US-C03 : actions à venir avec places restantes, triées par date. */
export async function actionsAVenir(uid: string): Promise<ActionAVenir[]> {
  const lignes = await enTantQue<Omit<ActionAVenir, 'date'> & { date: Date }>(
    await base(),
    uid,
    `select id, association_id, titre, date, lieu, point_rdv, materiel, nb_places, places_restantes
     from public.actions_a_venir
     order by date, titre`,
  )
  return lignes.map((l) => ({ ...l, date: iso(l.date) }))
}

export interface ActionAssociation {
  id: string
  titre: string
  date: string
  lieu: string
  nb_places: number
}

/** TECH-03 : actions publiées par l'association connectée. */
export async function actionsDeLAssociation(uid: string): Promise<ActionAssociation[]> {
  const lignes = await enTantQue<Omit<ActionAssociation, 'date'> & { date: Date }>(
    await base(),
    uid,
    `select id, titre, date, lieu, nb_places from public.actions where association_id = $1 order by date`,
    [uid],
  )
  return lignes.map((l) => ({ ...l, date: iso(l.date) }))
}

export interface AssociationResume {
  id: string
  nom: string
  association_validee: boolean
}

/** TECH-03 / US-ADM01 (admin) : comptes associations, en attente d'abord. La RLS ne renvoie rien aux autres rôles. */
export async function listerAssociations(uid: string): Promise<AssociationResume[]> {
  return enTantQue<AssociationResume>(await base(), uid, SQL_LISTER_ASSOCIATIONS)
}

/** US-ADM01 : l'admin valide un compte association (elle peut alors publier). */
export async function validerAssociation(uid: string, associationId: string): Promise<void> {
  try {
    await enTantQue(await base(), uid, SQL_VALIDER_ASSOCIATION, [associationId])
  } catch (e) {
    if (codeSql(e) === '42501') throw new ErreurApi('Seul un administrateur peut valider une association.')
    if (/association_introuvable/.test(String(e))) throw new ErreurApi('Ce compte n’est pas une association.')
    throw e
  }
}

/** US-A01 : une association validée publie une action. Renvoie l'id créé. */
export async function creerAction(uid: string, s: SaisieAction): Promise<string> {
  try {
    const [cree] = await enTantQue<{ id: string }>(await base(), uid, SQL_CREER_ACTION, [
      uid,
      s.titre.trim(),
      s.date,
      s.heure,
      s.lieu.trim(),
      s.point_rdv.trim(),
      s.materiel.trim(),
      Number(s.nb_places),
    ])
    if (!cree) throw new ErreurApi('La date et l’heure de début doivent être dans le futur.')
    return cree.id
  } catch (e) {
    if (codeSql(e) === '42501') throw new ErreurApi('Votre compte doit être validé par un administrateur pour publier.')
    throw e
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** US-C04 : détail d'une action, ou null si elle n'existe pas. */
export async function detailAction(uid: string, actionId: string): Promise<DetailAction | null> {
  if (!UUID.test(actionId)) return null
  const [a] = await enTantQue<Omit<DetailAction, 'date'> & { date: Date }>(await base(), uid, SQL_DETAIL_ACTION, [
    actionId,
  ])
  return a ? { ...a, date: iso(a.date) } : null
}

/** US-C05 (citoyen, 1 place) / US-G02 (groupe, N places) : m'inscrire à une action. */
export async function sInscrire(uid: string, actionId: string, nbParticipants = 1): Promise<void> {
  try {
    await enTantQue(await base(), uid, SQL_INSCRIRE, [uid, actionId, nbParticipants])
  } catch (e) {
    const code = codeSql(e)
    if (code === '23505') throw new ErreurApi('Vous êtes déjà inscrit à cette action.')
    if (code === 'BAP01')
      throw new ErreurApi(
        nbParticipants > 1
          ? `Il n’y a plus assez de places pour ${nbParticipants} participants.`
          : 'Il n’y a plus assez de places pour cette action.',
      )
    if (code === '42501') throw new ErreurApi('Inscription impossible : l’action est terminée.')
    throw e
  }
}

/** US-C06 : me désinscrire (libère la place). */
export async function seDesinscrire(uid: string, inscriptionId: string): Promise<void> {
  const supprimees = await enTantQue(await base(), uid, SQL_DESINSCRIRE, [inscriptionId, uid])
  if (supprimees.length === 0)
    throw new ErreurApi('Désinscription impossible : action commencée ou présence déjà validée.')
}

const ERREURS_PRESENCE: Record<string, string> = {
  BAP02: 'Vous n’êtes pas inscrit à cette action.',
  BAP03: 'Le code ne peut être saisi que le jour de l’action.',
  BAP04: 'Code incorrect. Vérifiez-le auprès de l’association.',
  BAP05: 'Votre présence est déjà validée.',
  BAP06: 'Ce type de compte ne peut pas valider cette présence.',
  BAP07: 'Indiquez au moins 1 présent.',
}

/** US-C07 : valider ma présence avec le code donné par l'association (jour J, une fois, inscrit). */
export async function validerPresence(uid: string, actionId: string, code: string): Promise<void> {
  if (!code.trim()) throw new ErreurApi('Saisissez le code donné par l’association.')
  try {
    await enTantQue(await base(), uid, SQL_VALIDER_PRESENCE, [actionId, code])
  } catch (e) {
    const message = ERREURS_PRESENCE[codeSql(e) ?? '']
    if (message) throw new ErreurApi(message)
    throw e
  }
}

/** US-G03 : le groupe valide sa présence (code + nombre de présents). Renvoie les points crédités. */
export async function validerPresenceGroupe(uid: string, actionId: string, code: string, nbPresents: number): Promise<number> {
  if (!code.trim()) throw new ErreurApi('Saisissez le code donné par l’association.')
  if (!Number.isInteger(nbPresents) || nbPresents < 1) throw new ErreurApi('Indiquez au moins 1 présent.')
  try {
    const [l] = await enTantQue<{ points: number }>(await base(), uid, SQL_VALIDER_PRESENCE_GROUPE, [
      actionId,
      code,
      nbPresents,
    ])
    return l.points
  } catch (e) {
    const message = ERREURS_PRESENCE[codeSql(e) ?? '']
    if (message) throw new ErreurApi(message)
    throw e
  }
}

export interface Signalement {
  id: string
  lieu: string
  description: string
  niveau_pollution: 'faible' | 'moyen' | 'fort'
  date: string
  statut: 'nouveau' | 'traite'
}

/** US-C28 : signaler une zone de déchets (en mon nom). */
export async function signaler(
  uid: string,
  s: { lieu: string; description: string; niveau: 'faible' | 'moyen' | 'fort' },
): Promise<void> {
  try {
    await enTantQue(await base(), uid, SQL_SIGNALER, [uid, s.lieu.trim(), s.description.trim(), s.niveau])
  } catch (e) {
    if (codeSql(e) === '23514') throw new ErreurApi('Signalement incomplet : vérifiez le lieu et la description.')
    throw e
  }
}

/** US-C28 : mes signalements, du plus récent au plus ancien. */
export async function mesSignalements(uid: string): Promise<Signalement[]> {
  const lignes = await enTantQue<Omit<Signalement, 'date'> & { date: Date }>(await base(), uid, SQL_MES_SIGNALEMENTS, [uid])
  return lignes.map((l) => ({ ...l, date: iso(l.date) }))
}

/** US-A06 : tous les signalements, du plus récent au plus ancien (association). */
export async function listerSignalements(uid: string): Promise<Signalement[]> {
  const lignes = await enTantQue<Omit<Signalement, 'date'> & { date: Date }>(await base(), uid, SQL_SIGNALEMENTS)
  return lignes.map((l) => ({ ...l, date: iso(l.date) }))
}

/** US-A06 : marquer un signalement « traité ». */
export async function marquerTraite(uid: string, signalementId: string): Promise<void> {
  const lignes = await enTantQue(await base(), uid, SQL_MARQUER_TRAITE, [signalementId])
  if (lignes.length === 0) throw new ErreurApi('Vous ne pouvez pas modifier ce signalement.')
}

export interface Inscrit {
  inscription_id: string
  nom: string
  role: Role
  type_structure: TypeStructure | null
  nom_referent: string | null
  nb_participants: number
  presence_validee: boolean
}

/** US-A03 : code de présence d'une action de l'association connectée (null si ce n'est pas la sienne). */
export async function codePresence(uid: string, actionId: string): Promise<string | null> {
  if (!UUID.test(actionId)) return null
  const [l] = await enTantQue<{ code: string | null }>(await base(), uid, SQL_CODE_PRESENCE, [actionId])
  return l?.code ?? null
}

/** US-A02 : inscrits d'une action de l'association connectée (vide si ce n'est pas la sienne). */
export async function inscritsAction(uid: string, actionId: string): Promise<Inscrit[]> {
  if (!UUID.test(actionId)) return []
  return enTantQue<Inscrit>(await base(), uid, SQL_INSCRITS_ACTION, [actionId])
}
