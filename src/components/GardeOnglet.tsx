import { useSyncExternalStore, type ReactNode } from 'react'
import { attenteOnglet } from '../lib/base'

/** Bloque l'application tant qu'un autre onglet BAP utilise la base locale. */
export default function GardeOnglet({ children }: { children: ReactNode }) {
  const attente = useSyncExternalStore(attenteOnglet.ecouter, attenteOnglet.lire)
  if (!attente) return children
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-6 text-center">
      <h1 className="text-xl font-bold text-sky-900">BAP est déjà ouvert dans un autre onglet</h1>
      <p className="mt-3 text-slate-700">
        Ce PoC garde ses données dans le navigateur : un seul onglet peut l’utiliser à la fois. Fermez l’autre
        onglet, cette page se débloquera automatiquement.
      </p>
    </main>
  )
}
