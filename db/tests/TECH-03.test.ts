// TECH-03 : la base n'expose à chaque rôle que les données de ses écrans.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let citoyen: string
let groupe: string
let assoValidee: string
let assoEnAttente: string
let administrateur: string

const insererAction = (uid: string) =>
  en(
    db,
    uid,
    `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
     values ($1, 'Nettoyage', now() + interval '5 days', 'Plougastel-Daoulas', 'Port', 20)`,
    [uid],
  )

beforeAll(async () => {
  db = await creerBase()
  citoyen = await creerUtilisateur(db, 'c@test.fr', { nom: 'Camille' })
  groupe = await creerUtilisateur(db, 'g@test.fr', {
    nom: 'Collège Victoire Daubié',
    role: 'groupe',
    type_structure: 'ecole',
    nom_referent: 'M. Le Gall',
  })
  assoValidee = await creerUtilisateur(db, 'a1@test.fr', { nom: 'Asso validée', role: 'association' })
  assoEnAttente = await creerUtilisateur(db, 'a2@test.fr', { nom: 'Asso en attente', role: 'association' })
  administrateur = await creerUtilisateur(db, 'admin@test.fr', { nom: 'Admin BAP' })
  await admin(db, 'update public.profils set association_validee = true where id = $1', [assoValidee])
  // Seule façon de créer un admin : par SQL, côté serveur.
  await admin(db, `update public.profils set role = 'admin' where id = $1`, [administrateur])
})

describe('TECH-03 — rôles', () => {
  it('le compte groupe a son type et son référent', async () => {
    const [p] = await en(db, groupe, 'select role, type_structure, nom_referent from public.profils')
    expect(p).toEqual({ role: 'groupe', type_structure: 'ecole', nom_referent: 'M. Le Gall' })
  })

  it('l’admin lit tous les profils (liste des associations)', async () => {
    const rows = await en<{ nom: string }>(
      db,
      administrateur,
      `select nom from public.profils where role = 'association' order by nom`,
    )
    expect(rows.map((r) => r.nom)).toEqual(['Asso en attente', 'Asso validée'])
  })

  it.each([
    ['citoyen', () => citoyen],
    ['groupe', () => groupe],
    ['association', () => assoValidee],
  ])('un %s ne voit pas la liste des associations (écran admin)', async (_role, uid) => {
    const rows = await en<{ id: string }>(db, uid(), `select id from public.profils where role = 'association'`)
    expect(rows.every((r) => r.id === uid())).toBe(true)
  })

  it('seule une association validée publie une action', async () => {
    await expect(insererAction(assoValidee)).resolves.toEqual([])
    await expect(insererAction(assoEnAttente)).rejects.toThrow(/row-level security/)
    await expect(insererAction(citoyen)).rejects.toThrow(/row-level security/)
    await expect(insererAction(groupe)).rejects.toThrow(/row-level security/)
    await expect(insererAction(administrateur)).rejects.toThrow(/row-level security/)
  })

  it('une association ne s’inscrit pas à une action ; citoyen et groupe oui', async () => {
    const [action] = await admin<{ id: string }>(db, 'select id from public.actions limit 1')
    const inscrire = (uid: string, n = 1) =>
      en(db, uid, 'insert into public.inscriptions (profil_id, action_id, nb_participants) values ($1, $2, $3)', [
        uid,
        action.id,
        n,
      ])
    await expect(inscrire(assoValidee)).rejects.toThrow(/row-level security/)
    await expect(inscrire(administrateur)).rejects.toThrow(/row-level security/)
    await expect(inscrire(citoyen)).resolves.toEqual([])
    await expect(inscrire(groupe, 12)).resolves.toEqual([])
  })
})
