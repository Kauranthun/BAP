// US-G01 : compte groupe (école / entreprise) — compte distinct, type et référent renseignés.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, en, type Db } from './db'

let db: Db
const creer = (email: string, meta: object) =>
  admin<{ id: string }>(db, 'select auth.creer_utilisateur($1, $2, $3) as id', [email, 'RadeDeBrest29', meta])

beforeAll(async () => {
  db = await creerBase()
})

describe('US-G01 — compte groupe', () => {
  it('une école crée un compte groupe distinct avec type et référent', async () => {
    const [{ id }] = await creer('college@test.fr', {
      nom: 'Collège Victoire Daubié',
      role: 'groupe',
      type_structure: 'ecole',
      nom_referent: 'Mme Kerbrat',
    })
    const [p] = await en(db, id, 'select nom, role, type_structure, nom_referent from public.profils where id = $1', [id])
    expect(p).toEqual({ nom: 'Collège Victoire Daubié', role: 'groupe', type_structure: 'ecole', nom_referent: 'Mme Kerbrat' })
  })

  it('une entreprise aussi', async () => {
    const [{ id }] = await creer('rse@test.fr', {
      nom: 'Entreprise du port',
      role: 'groupe',
      type_structure: 'entreprise',
      nom_referent: 'M. Le Gall',
    })
    const [p] = await admin(db, 'select type_structure from public.profils where id = $1', [id])
    expect(p).toEqual({ type_structure: 'entreprise' })
  })

  it('refus sans référent, sans type ou avec un type inconnu', async () => {
    await expect(creer('a@test.fr', { nom: 'Lycée', role: 'groupe', type_structure: 'ecole' })).rejects.toMatchObject({
      code: '23514',
    })
    await expect(creer('b@test.fr', { nom: 'Lycée', role: 'groupe', nom_referent: 'M. X' })).rejects.toMatchObject({
      code: '23514',
    })
    await expect(
      creer('c@test.fr', { nom: 'Lycée', role: 'groupe', type_structure: 'club', nom_referent: 'M. X' }),
    ).rejects.toThrow(/invalid input value for enum/)
  })

  it('aucune donnée personnelle de participant : le profil ne contient que nom, type, référent', async () => {
    const colonnes = await admin<{ column_name: string }>(
      db,
      `select column_name from information_schema.columns
       where table_schema = 'public' and table_name in ('profils', 'inscriptions') order by column_name`,
    )
    expect(colonnes.map((c) => c.column_name).sort()).toEqual(
      [
        'action_id', 'association_validee', 'cree_le', 'cree_le', 'id', 'id', 'nb_participants', 'nom',
        'nom_referent', 'points_gagnes', 'presence_validee', 'profil_id', 'role', 'type_structure',
      ].sort(),
    )
  })

  it('le groupe ne peut pas changer son type ni devenir association', async () => {
    const [{ id }] = await admin<{ id: string }>(db, `select id from public.profils where nom = 'Collège Victoire Daubié'`)
    await expect(en(db, id, `update public.profils set type_structure = 'entreprise' where id = $1`, [id])).rejects.toThrow(
      /permission denied/,
    )
    await expect(en(db, id, `update public.profils set role = 'association' where id = $1`, [id])).rejects.toThrow(
      /permission denied/,
    )
  })
})
