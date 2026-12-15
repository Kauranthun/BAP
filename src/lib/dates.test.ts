import { describe, expect, it } from 'vitest'
import { aujourdhuiParis, dateCourte, dateEtHeure, heure } from './dates'

describe('dates en Europe/Paris', () => {
  it('convertit l’UTC en heure de Paris (hiver, UTC+1)', () => {
    expect(heure('2026-12-20T08:30:00Z')).toBe('09:30')
    expect(dateCourte('2026-12-20T08:30:00Z')).toBe('dim. 20 déc. 2026')
  })
  it('gère l’heure d’été (UTC+2)', () => {
    expect(heure('2027-06-12T07:00:00Z')).toBe('09:00')
  })
  it('un horaire tard le soir en UTC tombe le lendemain à Paris', () => {
    expect(dateEtHeure('2026-12-19T23:30:00Z')).toBe('dim. 20 déc. 2026 à 00:30')
  })
})

describe('aujourdhuiParis', () => {
  it('23:30 UTC le 31/12 = 1er janvier à Paris', () => {
    expect(aujourdhuiParis(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01')
  })
})
