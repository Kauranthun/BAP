// Outils de test : la même base PostgreSQL embarquée (PGlite) que l'application, en mémoire.
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { enTantQue } from '../../src/lib/rls'

const racine = join(process.cwd(), 'db')
const lire = (...chemin: string[]) => readFileSync(join(racine, ...chemin), 'utf8')

export type Db = PGlite

/** Base neuve : auth locale + toutes les migrations (+ données de démo si demandé). */
export async function creerBase({ seed = false } = {}): Promise<Db> {
  const db = await PGlite.create({ extensions: { pgcrypto } })
  await db.exec(lire('auth-local.sql'))
  const migrations = readdirSync(join(racine, 'migrations')).filter((f) => f.endsWith('.sql')).sort()
  for (const fichier of migrations) await db.exec(lire('migrations', fichier))
  if (seed) await db.exec(lire('seed.sql'))
  return db
}

/** Crée un compte (sans mot de passe) ; le trigger crée le profil. */
export async function creerUtilisateur(db: Db, email: string, meta: Record<string, string> = {}): Promise<string> {
  const [{ id }] = (
    await db.query<{ id: string }>('insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id', [
      email,
      meta,
    ])
  ).rows
  return id
}

/** Requête au nom d'un utilisateur (uid) ou d'un visiteur (null), RLS active — même code que l'app. */
export function en<T = Record<string, unknown>>(db: Db, uid: string | null, sql: string, params: unknown[] = []) {
  return enTantQue<T>(db, uid, sql, params)
}

/** Requête en super-utilisateur (contourne la RLS) : sert à préparer les données de test. */
export async function admin<T = Record<string, unknown>>(db: Db, sql: string, params: unknown[] = []) {
  return (await db.query<T>(sql, params)).rows
}
