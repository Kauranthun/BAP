import { describe, expect, it } from 'vitest'
import { historiquePoints, niveau, progression, totalPoints } from './points'

describe('total des points', () => {
  it('vaut 0 sans inscription', () => {
    expect(totalPoints([])).toBe(0)
  })
  it('additionne les points gagnés', () => {
    expect(totalPoints([{ points_gagnes: 10 }, { points_gagnes: 0 }, { points_gagnes: 10 }])).toBe(20)
  })
})

describe('TECH-04 — niveau = 1 + partie entière(total / 50)', () => {
  it.each([
    [0, 1],
    [10, 1],
    [49, 1],
    [50, 2],
    [99, 2],
    [100, 3],
    [120, 3],
  ])('%i points → niveau %i', (total, attendu) => {
    expect(niveau(total)).toBe(attendu)
  })
  it('progression vers le niveau suivant', () => {
    expect(progression(0)).toEqual({ niveau: 1, acquis: 0, restants: 50, pourcentage: 0 })
    expect(progression(70)).toEqual({ niveau: 2, acquis: 20, restants: 30, pourcentage: 40 })
  })
})

describe('US-C08 — historique des points', () => {
  const ligne = (date: string, presence_validee: boolean, points_gagnes: number) => ({
    action: { date },
    presence_validee,
    points_gagnes,
  })
  it('garde les seules participations validées, la plus récente d’abord', () => {
    const h = historiquePoints([
      ligne('2026-12-01T09:00:00.000Z', true, 10),
      ligne('2026-12-20T09:00:00.000Z', false, 0),
      ligne('2026-12-10T09:00:00.000Z', true, 10),
    ])
    expect(h.map((l) => l.action.date)).toEqual(['2026-12-10T09:00:00.000Z', '2026-12-01T09:00:00.000Z'])
    expect(totalPoints(h)).toBe(20)
  })
  it('vide sans participation validée', () => {
    expect(historiquePoints([ligne('2026-12-20T09:00:00.000Z', false, 0)])).toEqual([])
  })
})
