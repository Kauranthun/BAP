import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { Profil } from '../lib/types'

export interface EtatAuth {
  session: Session | null
  profil: Profil | null
  /** Vrai tant que la session ou le profil sont en cours de chargement. */
  chargement: boolean
  rechargerProfil: () => Promise<void>
}

export const AuthContext = createContext<EtatAuth | null>(null)

export function useAuth(): EtatAuth {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}
