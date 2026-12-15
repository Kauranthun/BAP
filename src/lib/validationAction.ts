// US-A01 : contrôle du formulaire de création d'action (avant l'envoi à la base).
export interface SaisieAction {
  titre: string
  date: string // AAAA-MM-JJ
  heure: string // HH:MM (heure de Paris)
  lieu: string
  point_rdv: string
  materiel: string
  nb_places: string
}

export function verifierAction(s: SaisieAction): string[] {
  const erreurs: string[] = []
  const long = (v: string, min: number, max: number) => v.trim().length >= min && v.trim().length <= max
  if (!long(s.titre, 3, 120)) erreurs.push('Titre : 3 à 120 caractères.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) erreurs.push('Date obligatoire.')
  if (!/^\d{2}:\d{2}$/.test(s.heure)) erreurs.push('Heure de début obligatoire.')
  if (!long(s.lieu, 2, 120)) erreurs.push('Lieu : 2 à 120 caractères.')
  if (!long(s.point_rdv, 2, 200)) erreurs.push('Point de rendez-vous : 2 à 200 caractères.')
  if (s.materiel.trim().length > 500) erreurs.push('Matériel : 500 caractères maximum.')
  const places = Number(s.nb_places)
  if (!Number.isInteger(places) || places < 1 || places > 500) erreurs.push('Nombre de places : entier de 1 à 500.')
  return erreurs
}
