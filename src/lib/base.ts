import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import authLocale from '../../db/auth-local.sql?raw'
import seed from '../../db/seed.sql?raw'

// Base PostgreSQL embarquée dans le navigateur (PGlite), enregistrée dans IndexedDB.
// Au premier lancement : authentification locale, migrations puis données de démo.
const migrations = import.meta.glob<string>('../../db/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const SCRIPTS = [
  authLocale,
  ...Object.keys(migrations)
    .sort()
    .map((fichier) => migrations[fichier]),
  seed,
]

/** Empreinte du SQL : si le schéma change, une nouvelle base est créée (les anciennes données sont ignorées). */
function empreinte(texte: string): string {
  let h = 5381
  for (let i = 0; i < texte.length; i++) h = (h * 33) ^ texte.charCodeAt(i)
  return (h >>> 0).toString(36)
}

export const NOM_BASE = `bap-poc-${empreinte(SCRIPTS.join('\n'))}`

let instance: Promise<PGlite> | null = null

async function ouvrir(): Promise<PGlite> {
  const db = await PGlite.create(`idb://${NOM_BASE}`, { extensions: { pgcrypto } })
  const [{ prete }] = (await db.query<{ prete: boolean }>(`select to_regclass('public.profils') is not null as prete`))
    .rows
  if (!prete) {
    await db.transaction(async (tx) => {
      for (const script of SCRIPTS) await tx.exec(script)
    })
  }
  if (import.meta.env.DEV) exposerConsole(db)
  return db
}

/** Base unique de l'application (ouverte au premier appel). */
export function base(): Promise<PGlite> {
  instance ??= ouvrir()
  return instance
}

/** Efface toutes les données locales et recharge (retour aux données de démo). */
export async function reinitialiserBase(): Promise<void> {
  const db = await base()
  await db.close()
  await new Promise<void>((fin) => {
    const requete = indexedDB.deleteDatabase(`/pglite/${NOM_BASE}`)
    requete.onsuccess = requete.onerror = requete.onblocked = () => fin()
  })
  localStorage.clear()
  location.assign('/')
}

declare global {
  interface Window {
    /** Développement uniquement : `await bapSql('select * from profils')` dans la console (sans RLS). */
    bapSql?: (sql: string) => Promise<unknown[]>
  }
}

function exposerConsole(db: PGlite) {
  window.bapSql = async (sql: string) => {
    const resultats = await db.exec(sql)
    const lignes = resultats.at(-1)?.rows ?? []
    console.table(lignes)
    return lignes
  }
}
