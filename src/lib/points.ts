// TECH-04 : barème (à faire confirmer par le PO). La base applique le même barème
// (db/migrations/…_bareme_points.sql) : ces fonctions servent à l'affichage.
export const POINTS_PAR_PARTICIPATION = 10
export const POINTS_PAR_NIVEAU = 50

export interface LignePoints {
  points_gagnes: number
}

/** Total des points d'un utilisateur = somme des points de ses inscriptions. */
export function totalPoints(inscriptions: LignePoints[]): number {
  return inscriptions.reduce((total, i) => total + i.points_gagnes, 0)
}

/** Niveau = 1 + partie entière(total / 50). */
export function niveau(total: number): number {
  return 1 + Math.floor(Math.max(total, 0) / POINTS_PAR_NIVEAU)
}

/** Progression dans le niveau courant (pour la barre de US-C09). */
export function progression(total: number): { niveau: number; acquis: number; restants: number; pourcentage: number } {
  const t = Math.max(total, 0)
  const acquis = t % POINTS_PAR_NIVEAU
  return {
    niveau: niveau(t),
    acquis,
    restants: POINTS_PAR_NIVEAU - acquis,
    pourcentage: Math.round((acquis / POINTS_PAR_NIVEAU) * 100),
  }
}

export interface LigneHistorique extends LignePoints {
  presence_validee: boolean
  action: { date: string }
}

/** US-C08 : historique des points = participations validées ayant rapporté des points, la plus récente d'abord. */
export function historiquePoints<T extends LigneHistorique>(inscriptions: T[]): T[] {
  return inscriptions
    .filter((i) => i.presence_validee && i.points_gagnes > 0)
    .sort((a, b) => b.action.date.localeCompare(a.action.date))
}
