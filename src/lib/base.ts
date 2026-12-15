import type { PGliteInterface } from '@electric-sql/pglite'
import { PGliteWorker } from '@electric-sql/pglite/worker'
import { NOM_BASE } from './scripts'

// Base PostgreSQL embarquée (PGlite), partagée entre tous les onglets via un worker (voir base.worker.ts).

let instance: Promise<PGliteInterface> | null = null

async function ouvrir(): Promise<PGliteInterface> {
  const db = new PGliteWorker(new Worker(new URL('./base.worker.ts', import.meta.url), { type: 'module' }))
  await db.waitReady
  if (import.meta.env.DEV) exposerConsole(db)
  return db
}

/** Base unique de l'application (ouverte au premier appel). */
export function base(): Promise<PGliteInterface> {
  instance ??= ouvrir()
  return instance
}

/** Efface toutes les données locales et recharge (retour aux données de démo). Fermer les autres onglets avant. */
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

function exposerConsole(db: PGliteInterface) {
  window.bapSql = async (sql: string) => {
    const resultats = await db.exec(sql)
    const lignes = resultats.at(-1)?.rows ?? []
    console.table(lignes)
    return lignes
  }
}
