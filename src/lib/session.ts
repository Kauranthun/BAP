// Session locale : l'utilisateur connecté est mémorisé dans le navigateur.
export interface Session {
  uid: string
  email: string
}

const CLE = 'bap-session'
const ecouteurs = new Set<(session: Session | null) => void>()

export function lireSession(): Session | null {
  try {
    const brut = localStorage.getItem(CLE)
    return brut ? (JSON.parse(brut) as Session) : null
  } catch {
    return null
  }
}

export function ecrireSession(session: Session | null): void {
  if (session) localStorage.setItem(CLE, JSON.stringify(session))
  else localStorage.removeItem(CLE)
  ecouteurs.forEach((f) => f(session))
}

export function ecouterSession(f: (session: Session | null) => void): () => void {
  ecouteurs.add(f)
  return () => ecouteurs.delete(f)
}
