// US-C09 : voir son niveau — le niveau affiché (src/lib/points.ts) est celui calculé par la base.
import { beforeAll, describe, expect, it } from 'vitest'
import { niveau, progression } from '../../src/lib/points'
import { admin, creerBase, type Db } from './db'

let db: Db
beforeAll(async () => {
  db = await creerBase()
})

describe('US-C09 — niveau et progression', () => {
  it('même niveau à l’écran et en base, de 0 à 300 points', async () => {
    const rows = await admin<{ t: number; n: number }>(db, 'select t, public.niveau(t) as n from generate_series(0, 300) t')
    for (const { t, n } of rows) expect(niveau(t)).toBe(n)
  })

  it('progression : points acquis dans le niveau et points restants', () => {
    expect(progression(10)).toEqual({ niveau: 1, acquis: 10, restants: 40, pourcentage: 20 })
    expect(progression(50)).toEqual({ niveau: 2, acquis: 0, restants: 50, pourcentage: 0 })
    expect(progression(140)).toEqual({ niveau: 3, acquis: 40, restants: 10, pourcentage: 80 })
  })
})
