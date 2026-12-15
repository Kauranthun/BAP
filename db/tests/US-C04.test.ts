// US-C04 : détail d'une action — RDV, horaires, matériel.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_DETAIL_ACTION } from '../../src/lib/sql'
import { creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let citoyen: string
let groupe: string
const MINOU = 'b0000000-0000-4000-8000-000000000001'

beforeAll(async () => {
  db = await creerBase({ seed: true })
  citoyen = await creerUtilisateur(db, 'c@test.fr', { nom: 'Camille' })
  groupe = await creerUtilisateur(db, 'g@test.fr', {
    nom: 'Collège',
    role: 'groupe',
    type_structure: 'ecole',
    nom_referent: 'Mme Kerbrat',
  })
})

describe('US-C04 — détail d’une action', () => {
  it.each([
    ['citoyen', () => citoyen],
    ['groupe', () => groupe],
  ])('le %s voit le RDV, l’heure de début (Paris) et le matériel', async (_r, uid) => {
    const [a] = await en<Record<string, unknown> & { date: Date }>(db, uid(), SQL_DETAIL_ACTION, [MINOU])
    expect(a).toMatchObject({
      association_id: 'a0000000-0000-4000-8000-000000000001',
      titre: 'Nettoyage de la plage du Minou',
      lieu: 'Plouzané',
      point_rdv: 'Parking du phare du Minou',
      materiel: 'Gants et sacs fournis. Prévoir bottes et gourde.',
      nb_places: 20,
      places_restantes: 20,
      terminee: false,
    })
    const heureParis = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })
    expect(heureParis.format(a.date)).toBe('09:30')
    expect(a).not.toHaveProperty('code_presence')
  })

  it('identifiant inconnu → aucune ligne', async () => {
    expect(await en(db, citoyen, SQL_DETAIL_ACTION, ['00000000-0000-4000-8000-000000000000'])).toEqual([])
  })

  it('un visiteur anonyme ne lit pas le détail', async () => {
    await expect(en(db, null, SQL_DETAIL_ACTION, [MINOU])).rejects.toThrow(/permission denied/)
  })
})
