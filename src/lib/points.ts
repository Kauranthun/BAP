export interface LignePoints {
  points_gagnes: number
}

/** Total des points d'un utilisateur = somme des points de ses inscriptions. */
export function totalPoints(inscriptions: LignePoints[]): number {
  return inscriptions.reduce((total, i) => total + i.points_gagnes, 0)
}
