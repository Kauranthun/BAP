import { describe, expect, it } from 'vitest'
import { verifierParticipants } from './participants'

describe('US-G02 — nombre de participants d’un groupe', () => {
  it('accepte de 1 au nombre de places restantes', () => {
    expect(verifierParticipants('1', 10)).toBeNull()
    expect(verifierParticipants(' 10 ', 10)).toBeNull()
  })
  it('refuse vide, décimal, négatif ou zéro', () => {
    for (const s of ['', 'abc', '2.5', '-3']) expect(verifierParticipants(s, 10)).toMatch(/nombre entier/)
    expect(verifierParticipants('0', 10)).toMatch(/au moins 1/)
  })
  it('refuse plus que les places restantes, en les indiquant', () => {
    expect(verifierParticipants('11', 10)).toBe('Il ne reste que 10 places : réduisez le nombre de participants.')
    expect(verifierParticipants('2', 1)).toMatch(/que 1 place :/)
    expect(verifierParticipants('1', 0)).toBe('L’action est complète.')
  })
})
