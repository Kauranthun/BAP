// US-A06 : consulter les signalements — liste par date ; marquer « traité ».
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_MARQUER_TRAITE, SQL_MES_SIGNALEMENTS, SQL_SIGNALEMENTS } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let pierre: string
const RADE_PROPRE = 'a0000000-0000-4000-8000-000000000001'
const ADMIN = 'a0000000-0000-4000-8000-000000000009'
const ids: Record<string, string> = {}

beforeAll(async () => {
  db = await creerBase({ seed: true })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  pierre = await creerUtilisateur(db, 'pierre@test.fr', { nom: 'Pierre' })
  for (const [lieu, auteur, ilya] of [
    ['Ancien', camille, '3 days'],
    ['Récent', pierre, '1 hour'],
    ['Moyen', camille, '1 day'],
  ] as const) {
    const [s] = await admin<{ id: string }>(
      db,
      `insert into public.signalements (auteur_id, lieu, description, niveau_pollution, date)
       values ($1, $2, 'Déchets plastiques', 'moyen', now() - $3::interval) returning id`,
      [auteur, lieu, ilya],
    )
    ids[lieu] = s.id
  }
})

describe('US-A06 — consulter les signalements', () => {
  it('l’association voit tous les signalements, du plus récent au plus ancien', async () => {
    const rows = await en<{ lieu: string; statut: string }>(db, RADE_PROPRE, SQL_SIGNALEMENTS)
    expect(rows.map((r) => r.lieu)).toEqual(['Récent', 'Moyen', 'Ancien'])
    expect(rows.every((r) => r.statut === 'nouveau')).toBe(true)
  })

  it('la liste ne contient pas l’identité de l’auteur', async () => {
    const [r] = await en<Record<string, unknown>>(db, RADE_PROPRE, SQL_SIGNALEMENTS)
    expect(Object.keys(r).sort()).toEqual(['date', 'description', 'id', 'lieu', 'niveau_pollution', 'statut'])
  })

  it('un citoyen ne voit que les siens ; il ne peut pas marquer « traité »', async () => {
    expect((await en<{ lieu: string }>(db, pierre, SQL_SIGNALEMENTS)).map((r) => r.lieu)).toEqual(['Récent'])
    expect(await en(db, pierre, SQL_MARQUER_TRAITE, [ids['Récent']])).toEqual([])
    expect(await en(db, camille, SQL_MARQUER_TRAITE, [ids['Ancien']])).toEqual([])
  })

  it('l’association marque « traité » ; l’auteur voit le nouveau statut', async () => {
    expect(await en(db, RADE_PROPRE, SQL_MARQUER_TRAITE, [ids['Ancien']])).toHaveLength(1)
    const miens = await en<{ lieu: string; statut: string }>(db, camille, SQL_MES_SIGNALEMENTS, [camille])
    expect(miens.find((s) => s.lieu === 'Ancien')?.statut).toBe('traite')
    expect(miens.find((s) => s.lieu === 'Moyen')?.statut).toBe('nouveau')
  })

  it('l’association ne modifie que le statut', async () => {
    await expect(
      en(db, RADE_PROPRE, `update public.signalements set description = 'modifié' where id = $1`, [ids['Moyen']]),
    ).rejects.toThrow(/permission denied/)
    await expect(en(db, RADE_PROPRE, 'delete from public.signalements where id = $1', [ids['Moyen']])).rejects.toThrow(
      /permission denied/,
    )
  })

  it('l’admin voit aussi la liste ; un visiteur est refusé', async () => {
    expect(await en(db, ADMIN, SQL_SIGNALEMENTS)).toHaveLength(3)
    await expect(en(db, null, SQL_SIGNALEMENTS)).rejects.toThrow(/permission denied/)
  })
})
