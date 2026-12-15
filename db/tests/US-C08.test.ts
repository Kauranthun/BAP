// US-C08 : voir ses points et son total — historique et total sur le profil, pour soi seulement.
import { beforeAll, describe, expect, it } from 'vitest'
import { historiquePoints, totalPoints } from '../../src/lib/points'
import { SQL_MES_INSCRIPTIONS, SQL_VALIDER_PRESENCE } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let pierre: string

type Ligne = { titre: string; date: Date; presence_validee: boolean; points_gagnes: number }
const historique = async (uid: string) =>
  historiquePoints(
    (await en<Ligne>(db, uid, SQL_MES_INSCRIPTIONS, [uid])).map((l) => ({ ...l, action: { date: l.date.toISOString() } })),
  )

beforeAll(async () => {
  db = await creerBase()
  const asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  pierre = await creerUtilisateur(db, 'pierre@test.fr', { nom: 'Pierre' })
  for (const [titre, jours] of [['Ancienne', 0], ['Récente', 0], ['À venir', 5]] as const) {
    const [a] = await admin<{ id: string; code_presence: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, $2, ((now() at time zone 'Europe/Paris')::date + $3::int
               + case when $2 = 'Ancienne' then time '08:00' else time '18:00' end) at time zone 'Europe/Paris',
               'Brest', 'Ici', 10) returning id, code_presence`,
      [asso, titre, jours],
    )
    await admin(db, 'insert into public.inscriptions (profil_id, action_id) values ($1, $2)', [camille, a.id])
    if (jours === 0) await en(db, camille, SQL_VALIDER_PRESENCE, [a.id, a.code_presence])
  }
})

describe('US-C08 — points et total sur le profil', () => {
  it('historique : participations validées, la plus récente d’abord ; total = somme', async () => {
    const h = await historique(camille)
    expect(h.map((l) => [l.titre, l.points_gagnes])).toEqual([
      ['Récente', 10],
      ['Ancienne', 10],
    ])
    expect(totalPoints(h)).toBe(20)
  })

  it('un autre citoyen ne voit ni l’historique ni les points de Camille', async () => {
    expect(await historique(pierre)).toEqual([])
    expect(await en(db, pierre, SQL_MES_INSCRIPTIONS, [camille])).toEqual([])
  })
})
