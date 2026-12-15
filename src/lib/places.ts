/** Libellé des places restantes affiché sur une carte d'action. */
export function libellePlaces(restantes: number): string {
  if (restantes <= 0) return 'Complet'
  if (restantes === 1) return '1 place restante'
  return `${restantes} places restantes`
}
