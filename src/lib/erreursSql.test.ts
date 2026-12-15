import { describe, expect, it } from 'vitest'
import { codeSql } from './erreursSql'

describe('codeSql — erreurs PostgreSQL, avec ou sans worker', () => {
  it('utilise le code quand il est présent (PGlite direct)', () => {
    expect(codeSql(Object.assign(new Error('peu importe'), { code: '23505' }))).toBe('23505')
  })

  it.each([
    ['duplicate key value violates unique constraint "users_email_key"', '23505'],
    ['new row violates row-level security policy for table "inscriptions"', '42501'],
    ['permission denied for table actions', '42501'],
    ['places_insuffisantes', 'BAP01'],
    ['mot_de_passe_faible', '22023'],
    ['new row for relation "profils" violates check constraint "profils_groupe_complet"', '23514'],
  ])('déduit le code du message (worker) : %s', (message, code) => {
    expect(codeSql(new Error(message))).toBe(code)
  })

  it('erreur inconnue → undefined', () => {
    expect(codeSql(new Error('boom'))).toBeUndefined()
    expect(codeSql(null)).toBeUndefined()
  })
})
