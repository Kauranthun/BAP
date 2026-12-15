const FUSEAU = 'Europe/Paris'

const formatDate = new Intl.DateTimeFormat('fr-FR', {
  timeZone: FUSEAU,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatHeure = new Intl.DateTimeFormat('fr-FR', { timeZone: FUSEAU, hour: '2-digit', minute: '2-digit' })

/** « sam. 20 déc. 2026 » (fuseau Europe/Paris). */
export function dateCourte(iso: string): string {
  return formatDate.format(new Date(iso))
}

/** « 09:30 » (fuseau Europe/Paris). */
export function heure(iso: string): string {
  return formatHeure.format(new Date(iso))
}

/** « sam. 20 déc. 2026 à 09:30 ». */
export function dateEtHeure(iso: string): string {
  return `${dateCourte(iso)} à ${heure(iso)}`
}

/** Date du jour à Paris au format AAAA-MM-JJ (valeur min des champs date). */
export function aujourdhuiParis(maintenant: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: FUSEAU }).format(maintenant)
}
