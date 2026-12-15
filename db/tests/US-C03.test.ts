// US-C03 : liste des actions à venir — date, lieu, places restantes, triées par date.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
const MINOU = 'b0000000-0000-4000-8000-000000000001' // 20 places (seed)

beforeAll(async () => {
  db = await creerBase({ seed: true })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  const yann = await creerUtilisateur(db, 'yann@test.fr', { nom: 'Yann' })
  const college = await creerUtilisateur(db, 'college@test.fr', {
    nom: 'Collège',
    role: 'groupe',
    type_structure: 'ecole',
    nom_referent: 'Mme Kerbrat',
  })
  await admin(
    db,
    `insert into public.inscriptions (profil_id, action_id, nb_participants) values ($1, $4, 1), ($2, $4, 1), ($3, $4, 5)`,
    [camille, yann, college, MINOU],
  )
  // Une action passée, qui ne doit pas apparaître.
  await admin(
    db,
    `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
     values ('a0000000-0000-4000-8000-000000000001', 'Action passée', now() - interval '1 day', 'Plouzané', 'Ici', 10)`,
  )
})

type Ligne = { id: string; titre: string; date: Date; lieu: string; places_restantes: number }
const liste = (uid: string | null) =>
  en<Ligne>(db, uid, 'select id, titre, date, lieu, places_restantes from public.actions_a_venir order by date')

describe('US-C03 — liste des actions à venir', () => {
  it('ne contient que les 5 actions à venir, triées par date', async () => {
    const rows = await liste(camille)
    expect(rows).toHaveLength(5)
    expect(rows.map((r) => r.titre)).not.toContain('Action passée')
    const dates = rows.map((r) => new Date(r.date).getTime())
    expect(dates).toEqual([...dates].sort((a, b) => a - b))
  })

  it('places restantes = nb_places − somme des participants (groupes compris)', async () => {
    const rows = await liste(camille)
    const minou = rows.find((r) => r.id === MINOU)
    expect(minou?.places_restantes).toBe(20 - 7)
    const autre = rows.find((r) => r.titre.startsWith('Ramassage sur la plage du Moulin Blanc'))
    expect(autre?.places_restantes).toBe(30)
  })

  it('Camille voit le nombre total mais pas les inscriptions des autres', async () => {
    const inscrits = await en(db, camille, 'select profil_id from public.inscriptions')
    expect(inscrits).toEqual([{ profil_id: camille }])
  })

  it('la vue n’expose pas le code de présence', async () => {
    await expect(en(db, camille, 'select code_presence from public.actions_a_venir')).rejects.toThrow(
      /column .*code_presence.* does not exist/,
    )
  })

  it('un visiteur anonyme ne voit pas la liste', async () => {
    await expect(liste(null)).rejects.toThrow(/permission denied/)
    await expect(en(db, null, `select public.places_restantes('${MINOU}')`)).rejects.toThrow(/permission denied/)
  })
})
