// US-A03 : obtenir un code de présence — code unique par action.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_CODE_PRESENCE, SQL_CREER_ACTION } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let citoyen: string
const RADE_PROPRE = 'a0000000-0000-4000-8000-000000000001'
const MAINS_BLEUES = 'a0000000-0000-4000-8000-000000000002'
const MINOU = 'b0000000-0000-4000-8000-000000000001' // action de Rade Propre
const ADMIN = 'a0000000-0000-4000-8000-000000000009'

const code = async (uid: string | null, actionId: string) =>
  (await en<{ code: string | null }>(db, uid, SQL_CODE_PRESENCE, [actionId]))[0].code

beforeAll(async () => {
  db = await creerBase({ seed: true })
  citoyen = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
})

describe('US-A03 — code de présence', () => {
  it('chaque action de démo a un code de 6 caractères sans caractère ambigu', async () => {
    const rows = await admin<{ code_presence: string }>(db, 'select code_presence from public.actions')
    expect(rows).toHaveLength(5)
    for (const r of rows) expect(r.code_presence).toMatch(/^[A-HJKMNP-Z2-9]{6}$/)
  })

  it('une action publiée reçoit automatiquement son code', async () => {
    const demain = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
    const [{ id }] = await en<{ id: string }>(db, RADE_PROPRE, SQL_CREER_ACTION, [
      RADE_PROPRE, 'Nouvelle', demain, '10:00', 'Brest', 'Ici', '', 10,
    ])
    expect(await code(RADE_PROPRE, id)).toMatch(/^[A-HJKMNP-Z2-9]{6}$/)
  })

  it('les codes sont uniques (contrainte en base + 200 générations distinctes)', async () => {
    const rows = await admin<{ c: string }>(db, 'select public.generer_code_presence() as c from generate_series(1, 200)')
    expect(new Set(rows.map((r) => r.c)).size).toBe(200)
    const [a, b] = await admin<{ code_presence: string; id: string }>(db, 'select id, code_presence from public.actions limit 2')
    await expect(
      admin(db, 'update public.actions set code_presence = $1 where id = $2', [a.code_presence, b.id]),
    ).rejects.toMatchObject({ code: '23505' })
  })

  it('l’association propriétaire obtient le code de son action', async () => {
    const [{ code_presence }] = await admin<{ code_presence: string }>(
      db, 'select code_presence from public.actions where id = $1', [MINOU],
    )
    expect(await code(RADE_PROPRE, MINOU)).toBe(code_presence)
  })

  it('personne d’autre ne l’obtient : autre association, citoyen, admin', async () => {
    expect(await code(MAINS_BLEUES, MINOU)).toBeNull()
    expect(await code(citoyen, MINOU)).toBeNull()
    expect(await code(ADMIN, MINOU)).toBeNull()
    await expect(code(null, MINOU)).rejects.toThrow(/permission denied/)
  })

  it('la colonne reste illisible et non modifiable par le client', async () => {
    await expect(en(db, citoyen, 'select code_presence from public.actions')).rejects.toThrow(/permission denied/)
    await expect(en(db, RADE_PROPRE, 'select code_presence from public.actions')).rejects.toThrow(/permission denied/)
    await expect(
      en(db, RADE_PROPRE, `update public.actions set code_presence = 'AAAAAA' where id = $1`, [MINOU]),
    ).rejects.toThrow(/permission denied/)
  })

  it('l’association ne peut pas imposer son code à la création', async () => {
    await expect(
      en(db, RADE_PROPRE,
        `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places, code_presence)
         values ($1, 'Test', now() + interval '2 days', 'Brest', 'Ici', 5, 'AAAAAA')`, [RADE_PROPRE]),
    ).rejects.toThrow(/permission denied/)
  })

  it('les fonctions internes de génération ne sont pas appelables par le client', async () => {
    await expect(en(db, RADE_PROPRE, 'select public.generer_code_presence()')).rejects.toThrow(/permission denied/)
  })
})
