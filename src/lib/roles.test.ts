import { describe, expect, it } from 'vitest'
import { accueilDuRole, peutAcceder } from './roles'

describe('TECH-03 — chaque rôle n’accède qu’à ses écrans', () => {
  it('accueil par rôle', () => {
    expect(accueilDuRole('citoyen')).toBe('/actions')
    expect(accueilDuRole('groupe')).toBe('/actions')
    expect(accueilDuRole('association')).toBe('/association')
    expect(accueilDuRole('admin')).toBe('/admin')
  })

  it.each([
    ['citoyen', '/actions', true],
    ['citoyen', '/actions/123', true],
    ['citoyen', '/profil', true],
    ['citoyen', '/inscriptions', true],
    ['groupe', '/inscriptions', true],
    ['association', '/inscriptions', false],
    ['admin', '/inscriptions', false],
    ['citoyen', '/association', false],
    ['citoyen', '/admin', false],
    ['groupe', '/actions', true],
    ['groupe', '/profil', true],
    ['groupe', '/admin', false],
    ['association', '/association', true],
    ['association', '/actions', false],
    ['association', '/admin', false],
    ['admin', '/admin', true],
    ['admin', '/association', false],
    ['admin', '/profil', false],
    ['citoyen', '/actionsXYZ', false],
    ['citoyen', '/signaler', true],
    ['groupe', '/signaler', true],
    ['association', '/signaler', false],
    ['admin', '/signaler', false],
    ['association', '/signalements', true],
    ['citoyen', '/signalements', false],
    ['groupe', '/signalements', false],
  ] as const)('%s → %s : %s', (role, chemin, attendu) => {
    expect(peutAcceder(role, chemin)).toBe(attendu)
  })
})
