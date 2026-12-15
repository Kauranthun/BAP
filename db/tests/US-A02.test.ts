// US-A02 : voir les inscrits — noms et nombre de participants, groupes compris.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_INSCRIRE, SQL_INSCRITS_ACTION } from '../../src/lib/sql'
import { creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let college: string
const RADE_PROPRE = 'a0000000-0000-4000-8000-000000000001'
const MAINS_BLEUES = 'a0000000-0000-4000-8000-000000000002'
const MINOU = 'b0000000-0000-4000-8000-000000000001' // action de Rade Propre, 20 places

beforeAll(async () => {
  db = await creerBase({ seed: true })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  college = await creerUtilisateur(db, 'college@test.fr', {
    nom: 'Collège Victoire Daubié',
    role: 'groupe',
    type_structure: 'ecole',
    nom_referent: 'Mme Kerbrat',
  })
  await en(db, camille, SQL_INSCRIRE, [camille, MINOU, 1])
  await en(db, college, SQL_INSCRIRE, [college, MINOU, 12])
})

describe('US-A02 — voir les inscrits', () => {
  it('l’association voit noms et nombre de participants, groupe compris', async () => {
    const rows = await en(db, RADE_PROPRE, SQL_INSCRITS_ACTION, [MINOU])
    expect(rows.map(({ inscription_id: _id, ...r }) => r)).toEqual([
      { nom: 'Camille', role: 'citoyen', type_structure: null, nom_referent: null, nb_participants: 1, presence_validee: false },
      {
        nom: 'Collège Victoire Daubié',
        role: 'groupe',
        type_structure: 'ecole',
        nom_referent: 'Mme Kerbrat',
        nb_participants: 12,
        presence_validee: false,
      },
    ])
  })

  it('une autre association ne voit pas les inscrits', async () => {
    expect(await en(db, MAINS_BLEUES, SQL_INSCRITS_ACTION, [MINOU])).toEqual([])
  })

  it('un inscrit ne voit pas la liste des autres inscrits', async () => {
    expect(await en(db, camille, SQL_INSCRITS_ACTION, [MINOU])).toEqual([])
  })

  it('l’association ne lit toujours pas directement les profils des inscrits', async () => {
    expect(await en(db, RADE_PROPRE, 'select nom from public.profils where id = $1', [camille])).toEqual([])
  })

  it('un visiteur anonyme est refusé', async () => {
    await expect(en(db, null, SQL_INSCRITS_ACTION, [MINOU])).rejects.toThrow(/permission denied/)
  })
})
