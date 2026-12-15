import { describe, expect, it } from 'vitest'
import { totalPoints } from './points'

describe('total des points', () => {
  it('vaut 0 sans inscription', () => {
    expect(totalPoints([])).toBe(0)
  })
  it('additionne les points gagnés', () => {
    expect(totalPoints([{ points_gagnes: 10 }, { points_gagnes: 0 }, { points_gagnes: 10 }])).toBe(20)
  })
})
