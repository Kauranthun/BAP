// Outils de test : base PostgreSQL embarquée (PGlite) + simulation de Supabase.
import { PGlite } from '@electric-sql/pglite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const racine = join(process.cwd(), 'supabase')

export type Db = PGlite

/** Crée une base neuve : stub Supabase + toutes les migrations (+ seed si demandé). */
export async function creerBase({ seed = false } = {}): Promise<Db> {
  const db = new PGlite()
  await db.exec(readFileSync(join(racine, 'tests', 'supabase-stub.sql'), 'utf8'))
  const migrations = readdirSync(join(racine, 'migrations')).filter((f) => f.endsWith('.sql')).sort()
  for (const fichier of migrations) {
    await db.exec(readFileSync(join(racine, 'migrations', fichier), 'utf8'))
  }
  if (seed) await db.exec(readFileSync(join(racine, 'seed.sql'), 'utf8'))
  return db
}

/** Simule une inscription Supabase Auth (le trigger crée le profil). */
export async function creerUtilisateur(db: Db, email: string, meta: Record<string, string> = {}): Promise<string> {
  const id = crypto.randomUUID()
  await db.query('insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)', [id, email, meta])
  return id
}

/** Exécute une requête en tant qu'utilisateur connecté (uid) ou visiteur anonyme (null), RLS active. */
export async function en<T = Record<string, unknown>>(db: Db, uid: string | null, sql: string, params: unknown[] = []) {
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? ''])
  await db.exec(uid ? 'set role authenticated' : 'set role anon')
  try {
    return (await db.query<T>(sql, params)).rows
  } finally {
    await db.exec('reset role')
  }
}

/** Requête en super-utilisateur (contourne la RLS) : sert à préparer les données de test. */
export async function admin<T = Record<string, unknown>>(db: Db, sql: string, params: unknown[] = []) {
  return (await db.query<T>(sql, params)).rows
}
