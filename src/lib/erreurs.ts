/** Traduit les erreurs de Supabase Auth en messages compréhensibles. */
export function traduireErreurAuth(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('already registered') || m.includes('already been registered') || m.includes('already exists'))
    return 'Un compte existe déjà avec cet email.'
  if (m.includes('invalid login credentials')) return 'Email ou mot de passe incorrect.'
  if (m.includes('email not confirmed')) return 'Confirmez votre email avant de vous connecter (lien reçu par mail).'
  if (m.includes('password')) return 'Mot de passe refusé : il n’est pas assez sécurisé.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Trop de tentatives, réessayez dans quelques minutes.'
  if (m.includes('fetch')) return 'Connexion au serveur impossible. Vérifiez votre réseau.'
  return 'Une erreur est survenue. Réessayez.'
}
