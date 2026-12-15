import { describe, expect, it } from 'vitest'
import { emailValide, verifierMotDePasse } from './motDePasse'

describe('US-C01 — mot de passe sécurisé', () => {
  it('accepte un mot de passe conforme', () => {
    expect(verifierMotDePasse('RadeDeBrest29').valide).toBe(true)
  })

  it.each([
    ['Court1A', 'au moins 12 caractères'],
    ['sansmajuscule29', 'une majuscule'],
    ['SANSMINUSCULE29', 'une minuscule'],
    ['SansChiffreIci', 'un chiffre'],
  ])('refuse « %s » (%s)', (mdp, erreur) => {
    const r = verifierMotDePasse(mdp)
    expect(r.valide).toBe(false)
    expect(r.erreurs).toContain(erreur)
  })

  it('valide le format de l’email', () => {
    expect(emailValide('camille@exemple.fr')).toBe(true)
    expect(emailValide('camille@exemple')).toBe(false)
    expect(emailValide('pas un email')).toBe(false)
  })
})
