// US-C02 : après connexion, l'utilisateur voit SES inscriptions et ses points.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let yann: string

beforeAll(async () => {
  db = await creerBase()
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  yann = await creerUtilisateur(db, 'yann@test.fr', { nom: 'Yann' })
  const asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  const actions = await admin<{ id: string }>(
    db,
    `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
     values ($1, 'Action passée', now() - interval '7 days', 'Plouzané', 'Parking', 10),
            ($1, 'Action future', now() + interval '7 days', 'Brest', 'Plage', 10)
     returning id`,
    [asso],
  )
  await admin(
    db,
    `insert into public.inscriptions (profil_id, action_id, presence_validee, points_gagnes)
     values ($1, $2, true, 10), ($1, $3, false, 0), ($4, $2, true, 10)`,
    [camille, actions[0].id, actions[1].id, yann],
  )
})

describe('US-C02 — inscriptions et points visibles après connexion', () => {
  it('Camille voit ses 2 inscriptions avec le titre de l’action et 10 points au total', async () => {
    const rows = await en<{ titre: string; points_gagnes: number }>(
      db,
      camille,
      `select a.titre, i.points_gagnes from public.inscriptions i
       join public.actions a on a.id = i.action_id
       where i.profil_id = $1 order by a.date`,
      [camille],
    )
    expect(rows).toEqual([
      { titre: 'Action passée', points_gagnes: 10 },
      { titre: 'Action future', points_gagnes: 0 },
    ])
    expect(rows.reduce((t, r) => t + r.points_gagnes, 0)).toBe(10)
  })

  it('même sans filtre, la RLS ne montre jamais les inscriptions de Yann à Camille', async () => {
    const rows = await en<{ profil_id: string }>(db, camille, 'select profil_id from public.inscriptions')
    expect(new Set(rows.map((r) => r.profil_id))).toEqual(new Set([camille]))
  })

  it('déconnecté (anon), aucune inscription n’est lisible', async () => {
    await expect(en(db, null, 'select * from public.inscriptions')).rejects.toThrow(/permission denied/)
  })
})
