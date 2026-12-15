// US-A01 : une association validée crée une action, visible côté citoyens et groupes.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_CREER_ACTION } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let asso: string
let assoEnAttente: string
let citoyen: string
let groupe: string

const demain = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10)
const creer = (uid: string, pour: string, date = demain()) =>
  en<{ id: string }>(db, uid, SQL_CREER_ACTION, [
    pour,
    'Nettoyage du Moulin Blanc',
    date,
    '10:00',
    'Brest — Moulin Blanc',
    'Parking',
    'Gants fournis',
    15,
  ])

beforeAll(async () => {
  db = await creerBase()
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Rade Propre', role: 'association' })
  assoEnAttente = await creerUtilisateur(db, 'attente@test.fr', { nom: 'En attente', role: 'association' })
  citoyen = await creerUtilisateur(db, 'c@test.fr', { nom: 'Camille' })
  groupe = await creerUtilisateur(db, 'g@test.fr', {
    nom: 'Collège',
    role: 'groupe',
    type_structure: 'ecole',
    nom_referent: 'Mme Kerbrat',
  })
  await admin(db, 'update public.profils set association_validee = true where id = $1', [asso])
})

describe('US-A01 — créer une action', () => {
  it('l’association validée crée l’action, à 10:00 heure de Paris', async () => {
    const [{ id }] = await creer(asso, asso)
    const [a] = await admin<{ heure: string; association_id: string; code_presence: string | null }>(
      db,
      `select to_char(date at time zone 'Europe/Paris', 'HH24:MI') as heure, association_id, code_presence
       from public.actions where id = $1`,
      [id],
    )
    expect(a).toEqual({ heure: '10:00', association_id: asso, code_presence: expect.stringMatching(/^[A-Z2-9]{6}$/) })
  })

  it('l’action apparaît côté citoyens et groupes avec toutes ses places', async () => {
    for (const uid of [citoyen, groupe]) {
      const rows = await en<{ titre: string; places_restantes: number }>(
        db,
        uid,
        'select titre, places_restantes from public.actions_a_venir',
      )
      expect(rows).toEqual([{ titre: 'Nettoyage du Moulin Blanc', places_restantes: 15 }])
    }
  })

  it('une date passée n’est pas enregistrée', async () => {
    expect(await creer(asso, asso, '2020-01-01')).toEqual([])
  })

  it('refus : association non validée, citoyen, ou pour le compte d’une autre association', async () => {
    await expect(creer(assoEnAttente, assoEnAttente)).rejects.toThrow(/row-level security/)
    await expect(creer(citoyen, citoyen)).rejects.toThrow(/row-level security/)
    await expect(creer(asso, assoEnAttente)).rejects.toThrow(/row-level security/)
  })

  it('le code de présence ne peut pas être fixé par le client', async () => {
    await expect(
      en(
        db,
        asso,
        `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places, code_presence)
         values ($1, 'Test', now() + interval '1 day', 'Brest', 'Ici', 5, 'ABC')`,
        [asso],
      ),
    ).rejects.toThrow(/permission denied/)
  })
})
