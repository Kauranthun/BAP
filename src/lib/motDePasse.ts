// Politique de mot de passe (US-C01) : alignée sur le réglage Supabase
// « Minimum length 12 » + « Lowercase, uppercase letters and digits ».
export const LONGUEUR_MIN = 12

export interface ResultatMotDePasse {
  valide: boolean
  erreurs: string[]
}

export function verifierMotDePasse(mdp: string): ResultatMotDePasse {
  const erreurs: string[] = []
  if (mdp.length < LONGUEUR_MIN) erreurs.push(`au moins ${LONGUEUR_MIN} caractères`)
  if (!/[a-z]/.test(mdp)) erreurs.push('une minuscule')
  if (!/[A-Z]/.test(mdp)) erreurs.push('une majuscule')
  if (!/[0-9]/.test(mdp)) erreurs.push('un chiffre')
  return { valide: erreurs.length === 0, erreurs }
}

export function emailValide(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
}
