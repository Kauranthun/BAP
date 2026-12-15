// US-C06 : se désinscrire — la place est libérée.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_DESINSCRIRE, SQL_INSCRIRE } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let yann: string
const MINOU = 'b0000000-0000-4000-8000-000000000001' // 20 places

const places = async () => (await admin<{ n: number }>(db, 'select public.places_restantes($1) as n', [MINOU]))[0].n
const inscrire = async (uid: string) => (await en<{ id: string }>(db, uid, SQL_INSCRIRE, [uid, MINOU, 1]))[0].id

beforeAll(async () => {
  db = await creerBase({ seed: true })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  yann = await creerUtilisateur(db, 'yann@test.fr', { nom: 'Yann' })
})

describe('US-C06 — se désinscrire', () => {
  it('la place est libérée', async () => {
    const id = await inscrire(camille)
    expect(await places()).toBe(19)
    expect(await en(db, camille, SQL_DESINSCRIRE, [id, camille])).toEqual([{ action_id: MINOU }])
    expect(await places()).toBe(20)
  })

  it('on peut se réinscrire ensuite', async () => {
    await inscrire(camille)
    expect(await places()).toBe(19)
  })

  it('impossible de désinscrire quelqu’un d’autre', async () => {
    const idYann = await inscrire(yann)
    expect(await en(db, camille, SQL_DESINSCRIRE, [idYann, yann])).toEqual([])
    expect(await en(db, camille, 'delete from public.inscriptions where id = $1 returning id', [idYann])).toEqual([])
    expect(await places()).toBe(18)
  })

  it('impossible après validation de la présence', async () => {
    const [{ id }] = await admin<{ id: string }>(
      db,
      'update public.inscriptions set presence_validee = true where profil_id = $1 returning id',
      [yann],
    )
    expect(await en(db, yann, SQL_DESINSCRIRE, [id, yann])).toEqual([])
  })

  it('impossible une fois l’action passée', async () => {
    const [{ id: action }] = await admin<{ id: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ('a0000000-0000-4000-8000-000000000001', 'Passée', now() - interval '1 day', 'Brest', 'Ici', 5)
       returning id`,
    )
    const [{ id }] = await admin<{ id: string }>(
      db,
      'insert into public.inscriptions (profil_id, action_id) values ($1, $2) returning id',
      [camille, action],
    )
    expect(await en(db, camille, SQL_DESINSCRIRE, [id, camille])).toEqual([])
  })
})
