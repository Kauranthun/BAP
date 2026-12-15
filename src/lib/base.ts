import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { NOM_BASE, SCRIPTS } from './scripts'

// Base PostgreSQL embarquée (PGlite), enregistrée dans IndexedDB.
// UN SEUL onglet à la fois : chaque onglet garde sa copie en mémoire, deux onglets s'écraseraient
// leurs données. Un verrou du navigateur (Web Locks) réserve la base au premier onglet ; les autres
// attendent et se débloquent automatiquement quand il est fermé.

const VERROU = 'bap-base-locale'

// --- Attente d'un autre onglet (affichée par <GardeOnglet />) ---------------------------------
let enAttente = false
const ecouteurs = new Set<() => void>()
function signalerAttente(valeur: boolean) {
  enAttente = valeur
  ecouteurs.forEach((f) => f())
}
export const attenteOnglet = {
  lire: () => enAttente,
  ecouter: (f: () => void) => {
    ecouteurs.add(f)
    return () => {
      ecouteurs.delete(f)
    }
  },
}

/** Prend le verrou (en attendant si un autre onglet le détient) et le garde tant que la page vit. */
function prendreVerrou(): Promise<void> {
  if (!('locks' in navigator)) return Promise.resolve()
  return new Promise((obtenu) => {
    const garder = () => {
      signalerAttente(false)
      obtenu()
      return new Promise<never>(() => {}) // jamais résolue : verrou conservé jusqu'à la fermeture de l'onglet
    }
    navigator.locks.request(VERROU, { ifAvailable: true }, (verrou) => {
      if (verrou) return garder()
      signalerAttente(true)
      navigator.locks.request(VERROU, garder)
      return undefined
    })
  })
}

// --- Ouverture ------------------------------------------------------------------------------------
let instance: Promise<PGlite> | null = null

async function ouvrir(): Promise<PGlite> {
  await prendreVerrou()
  const db = await PGlite.create(`idb://${NOM_BASE}`, { extensions: { pgcrypto } })
  const { rows } = await db.query<{ prete: boolean }>(`select to_regclass('public.profils') is not null as prete`)
  if (!rows[0].prete) {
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
