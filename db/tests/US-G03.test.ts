// US-G03 : valider la présence du groupe — points selon présents, plafonnés aux inscrits.
import { beforeAll, describe, expect, it } from 'vitest'
import { totalPoints } from '../../src/lib/points'
import { SQL_DETAIL_ACTION, SQL_MES_INSCRIPTIONS, SQL_VALIDER_PRESENCE_GROUPE } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let asso: string
let college: string
let entreprise: string
let lycee: string
let camille: string
const A: Record<string, { id: string; code: string }> = {}

const paris = (jours: number, heure: string) =>
  `((now() at time zone 'Europe/Paris')::date + ${jours} + time '${heure}') at time zone 'Europe/Paris'`
const valider = (uid: string | null, cle: string, presents: number, code = A[cle].code) =>
  en<{ points: number }>(db, uid, SQL_VALIDER_PRESENCE_GROUPE, [A[cle].id, code, presents])
const points = async (uid: string) => totalPoints(await en<{ points_gagnes: number }>(db, uid, SQL_MES_INSCRIPTIONS, [uid]))

beforeAll(async () => {
  db = await creerBase()
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  const groupe = (email: string, nom: string) =>
    creerUtilisateur(db, email, { nom, role: 'groupe', type_structure: 'ecole', nom_referent: 'Réf.' })
  college = await groupe('college@test.fr', 'Collège')
  entreprise = await groupe('entreprise@test.fr', 'Entreprise')
  lycee = await groupe('lycee@test.fr', 'Lycée')
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  for (const [cle, expr] of [['jour', paris(0, '12:00')], ['demain', paris(1, '12:00')]] as const) {
    const [a] = await admin<{ id: string; code_presence: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, $2, ${expr}, 'Brest', 'Ici', 60) returning id, code_presence`,
      [asso, cle],
    )
    A[cle] = { id: a.id, code: a.code_presence }
    for (const [uid, n] of [[college, 12], [entreprise, 12], [camille, 1]] as const)
      await admin(db, 'insert into public.inscriptions (profil_id, action_id, nb_participants) values ($1, $2, $3)', [
        uid, a.id, n,
      ])
  }
})

describe('US-G03 — valider la présence du groupe', () => {
  it('points selon les présents : 10 présents sur 12 inscrits → 100 points', async () => {
    expect((await valider(college, 'jour', 10))[0].points).toBe(100)
    expect(await points(college)).toBe(100)
    const [d] = await en<{ ma_presence_validee: boolean; mes_points: number }>(db, college, SQL_DETAIL_ACTION, [A.jour.id])
    expect(d).toMatchObject({ ma_presence_validee: true, mes_points: 100 })
  })

  it('plafonné aux inscrits : 15 présents déclarés pour 12 inscrits → 120 points', async () => {
    expect((await valider(entreprise, 'jour', 15))[0].points).toBe(120)
  })

  it('une seule fois', async () => {
    await expect(valider(college, 'jour', 12)).rejects.toMatchObject({ code: 'BAP05' })
    expect(await points(college)).toBe(100)
  })

  it('mauvais code, jour J et nombre de présents contrôlés', async () => {
    await expect(valider(college, 'demain', 5, 'ZZZZZZ')).rejects.toMatchObject({ code: 'BAP03' })
    const [i] = await admin<{ id: string }>(
      db, 'select id from public.inscriptions where profil_id = $1 and action_id = $2', [college, A.jour.id],
    )
    await admin(db, 'update public.inscriptions set presence_validee = false where id = $1', [i.id])
    await expect(valider(college, 'jour', 5, 'ZZZZZZ')).rejects.toMatchObject({ code: 'BAP04' })
    await expect(valider(college, 'jour', 0)).rejects.toMatchObject({ code: 'BAP07' })
    expect(await points(college)).toBe(0)
  })

  it('inscrit seulement ; réservé aux groupes', async () => {
    await expect(valider(lycee, 'jour', 5)).rejects.toMatchObject({ code: 'BAP02' })
    await expect(valider(camille, 'jour', 1)).rejects.toMatchObject({ code: 'BAP06' })
    await expect(valider(asso, 'jour', 1)).rejects.toMatchObject({ code: 'BAP06' })
    await expect(valider(null, 'jour', 1)).rejects.toThrow(/permission denied/)
  })

  it('le groupe ne peut pas s’attribuer de points directement', async () => {
    await expect(
      en(db, lycee, 'update public.inscriptions set points_gagnes = 500 where profil_id = $1', [lycee]),
    ).rejects.toThrow(/permission denied/)
  })
})
