// TECH-04 : barème points et niveaux — points crédités automatiquement après validation.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_DETAIL_ACTION, SQL_MES_INSCRIPTIONS, SQL_VALIDER_PRESENCE } from '../../src/lib/sql'
import { totalPoints } from '../../src/lib/points'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let asso: string
let camille: string
const actions: { id: string; code: string }[] = []

beforeAll(async () => {
  db = await creerBase()
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  for (const titre of ['Matin', 'Midi', 'Soir']) {
    const [a] = await admin<{ id: string; code_presence: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, $2, ((now() at time zone 'Europe/Paris')::date + time '12:00') at time zone 'Europe/Paris',
               'Brest', 'Ici', 10) returning id, code_presence`,
      [asso, titre],
    )
    actions.push({ id: a.id, code: a.code_presence })
    await admin(db, 'insert into public.inscriptions (profil_id, action_id) values ($1, $2)', [camille, a.id])
  }
})

const mesPoints = async () =>
  totalPoints(await en<{ points_gagnes: number }>(db, camille, SQL_MES_INSCRIPTIONS, [camille]))

describe('TECH-04 — barème points et niveaux', () => {
  it('aucun point tant que la présence n’est pas validée', async () => {
    expect(await mesPoints()).toBe(0)
  })

  it('10 points crédités automatiquement à la validation de présence', async () => {
    await en(db, camille, SQL_VALIDER_PRESENCE, [actions[0].id, actions[0].code])
    expect(await mesPoints()).toBe(10)
    const [d] = await en<{ mes_points: number }>(db, camille, SQL_DETAIL_ACTION, [actions[0].id])
    expect(d.mes_points).toBe(10)
  })

  it('les points s’additionnent : 3 participations = 30 points', async () => {
    for (const a of actions.slice(1)) await en(db, camille, SQL_VALIDER_PRESENCE, [a.id, a.code])
    expect(await mesPoints()).toBe(30)
  })

  it('le client ne peut pas s’attribuer de points', async () => {
    await expect(
      en(db, camille, 'update public.inscriptions set points_gagnes = 1000 where profil_id = $1', [camille]),
    ).rejects.toThrow(/permission denied/)
    await expect(
      en(db, camille, 'insert into public.inscriptions (profil_id, action_id, points_gagnes) values ($1, $2, 99)', [
        camille, actions[0].id,
      ]),
    ).rejects.toThrow(/permission denied/)
    expect(await mesPoints()).toBe(30)
  })

  it('niveau en base = 1 + partie entière(total / 50)', async () => {
    const rows = await admin<{ t: number; n: number }>(
      db, 'select t, public.niveau(t) as n from unnest(array[0, 49, 50, 99, 100, 120]) t',
    )
    expect(rows.map((r) => [r.t, r.n])).toEqual([[0, 1], [49, 1], [50, 2], [99, 2], [100, 3], [120, 3]])
  })

  it('une remise à « non validée » (par l’administration de la base) retire les points', async () => {
    await admin(db, 'update public.inscriptions set presence_validee = false where action_id = $1', [actions[2].id])
    expect(await mesPoints()).toBe(20)
  })
})
