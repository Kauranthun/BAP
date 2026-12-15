// US-C05 : s'inscrire en un clic — places décrémentées, refus si complet.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_DETAIL_ACTION, SQL_INSCRIRE } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let asso: string
let petite: string // action à 2 places
let passee: string
const citoyens: string[] = []
let groupe: string

const places = async (actionId: string) =>
  (await admin<{ n: number }>(db, 'select public.places_restantes($1) as n', [actionId]))[0].n
const inscrire = (uid: string, actionId: string, n = 1) => en(db, uid, SQL_INSCRIRE, [uid, actionId, n])

beforeAll(async () => {
  db = await creerBase()
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  const creer = async (titre: string, quand: string, nb: number) =>
    (
      await admin<{ id: string }>(
        db,
        `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
         values ($1, $2, now() + $3::interval, 'Brest', 'Ici', $4) returning id`,
        [asso, titre, quand, nb],
      )
    )[0].id
  petite = await creer('Petite action', '2 days', 2)
  passee = await creer('Action passée', '-2 days', 10)
  for (const n of [1, 2, 3]) citoyens.push(await creerUtilisateur(db, `c${n}@test.fr`, { nom: `Citoyen ${n}` }))
  groupe = await creerUtilisateur(db, 'g@test.fr', {
    nom: 'Collège',
    role: 'groupe',
    type_structure: 'ecole',
    nom_referent: 'Mme Kerbrat',
  })
})

describe('US-C05 — inscription en un clic', () => {
  it('une inscription décrémente les places et apparaît dans le détail', async () => {
    expect(await places(petite)).toBe(2)
    await inscrire(citoyens[0], petite)
    expect(await places(petite)).toBe(1)
    const [d] = await en<{ mon_inscription_id: string | null; places_restantes: number }>(
      db,
      citoyens[0],
      SQL_DETAIL_ACTION,
      [petite],
    )
    expect(d.mon_inscription_id).not.toBeNull()
    expect(d.places_restantes).toBe(1)
  })

  it('un autre inscrit ne voit pas l’inscription du premier comme la sienne', async () => {
    const [d] = await en<{ mon_inscription_id: string | null }>(db, citoyens[1], SQL_DETAIL_ACTION, [petite])
    expect(d.mon_inscription_id).toBeNull()
  })

  it('pas de double inscription', async () => {
    await expect(inscrire(citoyens[0], petite)).rejects.toMatchObject({ code: '23505' })
  })

  it('refus quand l’action est complète', async () => {
    await inscrire(citoyens[1], petite)
    expect(await places(petite)).toBe(0)
    await expect(inscrire(citoyens[2], petite)).rejects.toMatchObject({ code: 'BAP01' })
    expect(await places(petite)).toBe(0)
  })

  it('un groupe trop nombreux est refusé (N places demandées)', async () => {
    const [{ id }] = await admin<{ id: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, 'Moyenne', now() + interval '3 days', 'Brest', 'Ici', 10) returning id`,
      [asso],
    )
    await expect(inscrire(groupe, id, 11)).rejects.toMatchObject({ code: 'BAP01' })
    await inscrire(groupe, id, 10)
    expect(await places(id)).toBe(0)
  })

  it('refus pour une action passée', async () => {
    await expect(inscrire(citoyens[2], passee)).rejects.toThrow(/row-level security/)
  })

  it('un citoyen ne réserve qu’une place', async () => {
    const [{ id }] = await admin<{ id: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, 'Grande', now() + interval '4 days', 'Brest', 'Ici', 50) returning id`,
      [asso],
    )
    await expect(inscrire(citoyens[2], id, 3)).rejects.toThrow(/row-level security/)
  })
})
