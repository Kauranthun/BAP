import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { supabase, supabaseConfigure } from '../lib/supabase'
import { COLONNES_PROFIL, type Profil } from '../lib/types'
import { AuthContext } from './contexte'

interface ProfilCharge {
  /** Utilisateur pour lequel le profil a été chargé (null = personne). */
  uid: string | null
  profil: Profil | null
}

async function lireProfil(uid: string): Promise<Profil | null> {
  const { data } = await supabase.from('profils').select(COLONNES_PROFIL).eq('id', uid).maybeSingle<Profil>()
  return data ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [sessionChargee, setSessionChargee] = useState(!supabaseConfigure)
  const [charge, setCharge] = useState<ProfilCharge>({ uid: null, profil: null })

  useEffect(() => {
    if (!supabaseConfigure) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionChargee(true)
    })
    // Ne pas appeler Supabase dans ce callback (risque de blocage) : on ne fait que stocker la session.
    const { data } = supabase.auth.onAuthStateChange((_evenement, nouvelle) => setSession(nouvelle))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id ?? null

  useEffect(() => {
    if (!uid) return
    let actif = true
    lireProfil(uid).then((profil) => {
      if (actif) setCharge({ uid, profil })
    })
    return () => {
      actif = false
    }
  }, [uid])

  const rechargerProfil = useCallback(async () => {
    if (uid) setCharge({ uid, profil: await lireProfil(uid) })
  }, [uid])

  // Sans session, rien à charger ; sinon le profil doit correspondre à l'utilisateur courant.
  const profilAJour = uid === null || charge.uid === uid
  return (
    <AuthContext.Provider
      value={{
        session,
        profil: uid !== null && charge.uid === uid ? charge.profil : null,
        chargement: !sessionChargee || !profilAJour,
        rechargerProfil,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
