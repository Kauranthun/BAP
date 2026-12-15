import { describe, expect, it } from 'vitest'
import { traduireErreurAuth } from './erreurs'

describe('traduction des erreurs Supabase Auth', () => {
  it('email déjà utilisé', () => {
    expect(traduireErreurAuth('User already registered')).toBe('Un compte existe déjà avec cet email.')
  })
  it('identifiants invalides', () => {
    expect(traduireErreurAuth('Invalid login credentials')).toBe('Email ou mot de passe incorrect.')
  })
  it('message inconnu', () => {
    expect(traduireErreurAuth('boom')).toBe('Une erreur est survenue. Réessayez.')
  })
})
