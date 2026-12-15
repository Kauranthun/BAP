// US-C27 : mes inscriptions — liste filtrée sur l'utilisateur.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_INSCRIRE, SQL_MES_INSCRIPTIONS } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let yann: string
const MINOU = 'b0000000-0000-4000-8000-000000000001'
const MOULIN = 'b0000000-0000-4000-8000-000000000002'
const DELLEC = 'b0000000-0000-4000-8000-000000000005'

beforeAll(async () => {
  db = await creerBase({ seed: true })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  yann = await creerUtilisateur(db, 'yann@test.fr', { nom: 'Yann' })
  await en(db, camille, SQL_INSCRIRE, [camille, DELLEC, 1])
  await en(db, camille, SQL_INSCRIRE, [camille, MINOU, 1])
  await en(db, yann, SQL_INSCRIRE, [yann, MOULIN, 1])
  // Une participation passée, validée (préparée en super-utilisateur).
  const [{ id }] = await admin<{ id: string }>(
    db,
    `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
     values ('a0000000-0000-4000-8000-000000000001', 'Action passée', now() - interval '10 days', 'Plouzané', 'Ici', 10)
     returning id`,
  )
  await admin(
    db,
    'insert into public.inscriptions (profil_id, action_id, presence_validee, points_gagnes) values ($1, $2, true, 10)',
    [camille, id],
  )
})

type Ligne = { titre: string; terminee: boolean; presence_validee: boolean }

describe('US-C27 — mes inscriptions', () => {
  it('Camille voit ses 3 inscriptions, triées par date, passées marquées « terminées »', async () => {
    const rows = await en<Ligne>(db, camille, SQL_MES_INSCRIPTIONS, [camille])
    expect(rows.map((r) => [r.titre, r.terminee, r.presence_validee])).toEqual([
      ['Action passée', true, true],
      ['Nettoyage de la plage du Minou', false, false],
      ['Anse du Dellec en famille', false, false],
    ])
  })

  it('la liste est filtrée sur l’utilisateur : celles de Yann n’apparaissent jamais', async () => {
    const rows = await en<Ligne>(db, camille, SQL_MES_INSCRIPTIONS, [camille])
    expect(rows.map((r) => r.titre)).not.toContain('Ramassage sur la plage du Moulin Blanc')
  })

  it('même en demandant la liste de Yann, Camille n’obtient rien (RLS)', async () => {
    expect(await en(db, camille, SQL_MES_INSCRIPTIONS, [yann])).toEqual([])
  })
})
