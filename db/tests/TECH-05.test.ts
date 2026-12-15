// TECH-05 : données de démo — 2 associations validées, 5 actions.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db

beforeAll(async () => {
  db = await creerBase({ seed: true })
})

describe('TECH-05 — données de démo', () => {
  it('2 associations validées', async () => {
    const rows = await admin(db, `select nom, association_validee from public.profils where role = 'association' order by nom`)
    expect(rows).toEqual([
      { nom: "Les Mains Bleues d'Iroise", association_validee: true },
      { nom: 'Rade Propre', association_validee: true },
    ])
  })

  it('5 actions à venir, aux 3 lieux demandés', async () => {
    const rows = await admin<{ lieu: string; a_venir: boolean }>(
      db,
      'select lieu, date > now() as a_venir from public.actions order by date',
    )
    expect(rows).toHaveLength(5)
    expect(rows.every((r) => r.a_venir)).toBe(true)
    const lieux = new Set(rows.map((r) => r.lieu))
    expect([...lieux].some((l) => l.includes('Plouzané'))).toBe(true)
    expect([...lieux].some((l) => l.includes('Moulin Blanc'))).toBe(true)
    expect([...lieux].some((l) => l.includes('Plougastel-Daoulas'))).toBe(true)
  })

  it('le seed est rejouable sans doublon', async () => {
    await db.exec(readFileSync(join(process.cwd(), 'db', 'seed.sql'), 'utf8'))
    const [{ n }] = await admin<{ n: number }>(db, 'select count(*)::int as n from public.actions')
    const [{ u }] = await admin<{ u: number }>(db, 'select count(*)::int as u from auth.users')
    expect(n).toBe(5)
    expect(u).toBe(3)
  })

  it('un compte admin de démo existe', async () => {
    const [p] = await admin(db, `select nom, role from public.profils where id = 'a0000000-0000-4000-8000-000000000009'`)
    expect(p).toEqual({ nom: 'Admin BAP', role: 'admin' })
  })

  it('un citoyen voit les 5 actions de démo', async () => {
    const citoyen = await creerUtilisateur(db, 'demo@test.fr', { nom: 'Démo' })
    const rows = await en(db, citoyen, 'select id from public.actions')
    expect(rows).toHaveLength(5)
  })
})
