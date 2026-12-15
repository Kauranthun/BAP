import { describe, expect, it } from 'vitest'
import { libellePlaces } from './places'

describe('US-C03 — libellé des places restantes', () => {
  it.each([
    [0, 'Complet'],
    [-2, 'Complet'],
    [1, '1 place restante'],
    [14, '14 places restantes'],
  ])('%i → %s', (n, attendu) => {
    expect(libellePlaces(n)).toBe(attendu)
  })
})
