/** US-G02 : contrôle du nombre de participants saisi par un groupe (la base revérifie les places). */
export function verifierParticipants(saisie: string, placesRestantes: number): string | null {
  const texte = saisie.trim()
  if (!/^\d+$/.test(texte)) return 'Indiquez un nombre entier de participants.'
  const n = Number(texte)
  if (n < 1) return 'Il faut au moins 1 participant.'
  if (n > placesRestantes)
    return placesRestantes === 0
      ? 'L’action est complète.'
      : `Il ne reste que ${placesRestantes} place${placesRestantes > 1 ? 's' : ''} : réduisez le nombre de participants.`
  return null
}
