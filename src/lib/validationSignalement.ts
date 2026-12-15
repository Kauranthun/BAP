// US-C28 : contrôle du formulaire de signalement (la base revérifie par ses contraintes).
export type NiveauPollution = 'faible' | 'moyen' | 'fort'

export const NIVEAUX_POLLUTION: { valeur: NiveauPollution; libelle: string; aide: string }[] = [
  { valeur: 'faible', libelle: 'Faible', aide: 'Quelques déchets épars' },
  { valeur: 'moyen', libelle: 'Moyen', aide: 'Déchets visibles un peu partout' },
  { valeur: 'fort', libelle: 'Fort', aide: 'Zone très polluée, dépôt important' },
]

export interface SaisieSignalement {
  lieu: string
  description: string
  niveau: NiveauPollution | ''
}

export function verifierSignalement(s: SaisieSignalement): string[] {
  const erreurs: string[] = []
  const lieu = s.lieu.trim().length
  const description = s.description.trim().length
  if (lieu < 2 || lieu > 120) erreurs.push('Lieu : 2 à 120 caractères.')
  if (description < 5 || description > 1000) erreurs.push('Description : 5 à 1000 caractères.')
  if (!NIVEAUX_POLLUTION.some((n) => n.valeur === s.niveau)) erreurs.push('Choisissez un niveau de pollution.')
  return erreurs
}
