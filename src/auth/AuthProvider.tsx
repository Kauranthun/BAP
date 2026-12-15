import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { lireProfil } from '../lib/api'
import { ecouterSession, ecrireSession, lireSession, type Session } from '../lib/session'
import type { Profil } from '../lib/types'
import { AuthContext } from './contexte'

interface ProfilCharge {
  /** Utilisateur pour lequel le profil a été chargé. */
  uid: string | null
  profil: Profil | null
}

async function chargerOuDeconnecter(uid: string): Promise<Profil | null> {
  const profil = await lireProfil(uid)
  // Session d'une ancienne base locale (réinitialisée) : on déconnecte proprement.
  if (!profil) ecrireSession(null)
  return profil
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(lireSession)
  const [charge, setCharge] = useState<ProfilCharge>({ uid: null, profil: null })

  useEffect(() => ecouterSession(setSession), [])

  const uid = session?.uid ?? null

  useEffect(() => {
    if (!uid) return
    let actif = true
    chargerOuDeconnecter(uid).then((profil) => {
      if (actif) setCharge({ uid, profil })
    })
    return () => {
      actif = false
    }
  }, [uid])

  const rechargerProfil = useCallback(async () => {
    if (uid) setCharge({ uid, profil: await chargerOuDeconnecter(uid) })
  }, [uid])

  // Sans session, rien à charger ; sinon le profil doit correspondre à l'utilisateur courant.
  const profilAJour = uid === null || charge.uid === uid
  return (
    <AuthContext.Provider
      value={{
        session,
        profil: uid !== null && charge.uid === uid ? charge.profil : null,
        chargement: !profilAJour,
        rechargerProfil,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
