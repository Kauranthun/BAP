import { describe, expect, it } from 'vitest'
import { verifierSignalement } from './validationSignalement'

describe('US-C28 — formulaire de signalement', () => {
  it('accepte une saisie complète', () => {
    expect(verifierSignalement({ lieu: 'Plage du Minou', description: 'Filets et bouteilles', niveau: 'moyen' })).toEqual([])
  })
  it('exige lieu, description et niveau', () => {
    expect(verifierSignalement({ lieu: ' ', description: 'abc', niveau: '' })).toEqual([
      'Lieu : 2 à 120 caractères.',
      'Description : 5 à 1000 caractères.',
      'Choisissez un niveau de pollution.',
    ])
  })
  it('refuse les textes trop longs', () => {
    expect(verifierSignalement({ lieu: 'x'.repeat(121), description: 'y'.repeat(1001), niveau: 'fort' })).toHaveLength(2)
  })
})
