import { describe, expect, it } from 'vitest'
import { niveau, progression, totalPoints } from './points'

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
