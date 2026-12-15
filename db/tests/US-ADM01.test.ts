// US-ADM01 : valider les comptes associations — une association non validée ne peut pas publier.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_CREER_ACTION, SQL_LISTER_ASSOCIATIONS, SQL_VALIDER_ASSOCIATION } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let nouvelle: string
let autre: string
let citoyen: string
const ADMIN = 'a0000000-0000-4000-8000-000000000009'
const RADE_PROPRE = 'a0000000-0000-4000-8000-000000000001'

const demain = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
const publier = (uid: string) =>
  en(db, uid, SQL_CREER_ACTION, [uid, 'Ma première action', demain, '10:00', 'Brest', 'Ici', '', 10])
const valider = (uid: string | null, cible: string) => en(db, uid, SQL_VALIDER_ASSOCIATION, [cible])
const validee = async (id: string) =>
  (await admin<{ v: boolean }>(db, 'select association_validee as v from public.profils where id = $1', [id]))[0].v

beforeAll(async () => {
  db = await creerBase({ seed: true })
  nouvelle = await creerUtilisateur(db, 'nouvelle@test.fr', { nom: 'Les Goélands', role: 'association' })
  autre = await creerUtilisateur(db, 'autre@test.fr', { nom: 'Asso Bis', role: 'association' })
  citoyen = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
})

describe('US-ADM01 — valider les comptes associations', () => {
  it('une association inscrite est « en attente » et ne peut pas publier', async () => {
    expect(await validee(nouvelle)).toBe(false)
    await expect(publier(nouvelle)).rejects.toThrow(/row-level security/)
  })

  it('l’admin voit les associations, celles en attente en premier', async () => {
    const rows = await en<{ nom: string; association_validee: boolean }>(db, ADMIN, SQL_LISTER_ASSOCIATIONS)
    expect(rows).toHaveLength(4)
    expect(rows.map((r) => r.association_validee)).toEqual([false, false, true, true])
    expect(rows.slice(0, 2).map((r) => r.nom)).toEqual(['Asso Bis', 'Les Goélands'])
  })

  it('ni l’association elle-même, ni une autre, ni un citoyen ne peuvent valider', async () => {
    for (const uid of [nouvelle, RADE_PROPRE, citoyen])
      await expect(valider(uid, nouvelle)).rejects.toThrow(/reserve_admin|permission denied/)
    await expect(valider(null, nouvelle)).rejects.toThrow(/permission denied/)
    expect(await validee(nouvelle)).toBe(false)
  })

  it('l’association ne peut pas se valider en écrivant directement son profil', async () => {
    await expect(
      en(db, nouvelle, 'update public.profils set association_validee = true where id = $1', [nouvelle]),
    ).rejects.toThrow(/permission denied/)
  })

  it('l’admin valide l’association, qui peut alors publier', async () => {
    await valider(ADMIN, nouvelle)
    expect(await validee(nouvelle)).toBe(true)
    const [{ id }] = await publier(nouvelle)
    expect(id).toBeTruthy()
    expect(await validee(autre)).toBe(false) // les autres restent en attente
  })

  it('valider un compte qui n’est pas une association est refusé (rien ne change)', async () => {
    await expect(valider(ADMIN, citoyen)).rejects.toThrow(/association_introuvable/)
    const [p] = await admin<{ role: string; v: boolean }>(
      db, 'select role, association_validee as v from public.profils where id = $1', [citoyen],
    )
    expect(p).toEqual({ role: 'citoyen', v: false })
  })
})
