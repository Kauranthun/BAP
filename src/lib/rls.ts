import type { PGliteInterface } from '@electric-sql/pglite'

/**
 * Exécute une requête AU NOM d'un utilisateur, avec la RLS active :
 * rôle `authenticated` (ou `anon` si uid = null) et auth.uid() = uid.
 * Tout se passe dans une transaction : rôle et utilisateur ne fuient pas vers la requête suivante.
 */
export async function enTantQue<T>(db: PGliteInterface, uid: string | null, sql: string, params: unknown[] = []): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid ?? ''])
    await tx.exec(uid ? 'set local role authenticated' : 'set local role anon')
    return (await tx.query<T>(sql, params)).rows
  })
}
