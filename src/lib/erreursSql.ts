// Code SQLSTATE d'une erreur PostgreSQL.
// En direct (PGlite, tests), l'erreur porte `code`. À travers le worker partagé entre onglets,
// seul le message est transmis : on retrouve alors le code à partir du message.
const PAR_MESSAGE: [RegExp, string][] = [
  [/duplicate key value/i, '23505'],
  [/row-level security|permission denied/i, '42501'],
  [/places_insuffisantes/, 'BAP01'],
  [/pas_inscrit/, 'BAP02'],
  [/hors_jour_action/, 'BAP03'],
  [/code_invalide/, 'BAP04'],
  [/presence_deja_validee/, 'BAP05'],
  [/validation_reservee_(citoyens|groupes)/, 'BAP06'],
  [/nb_presents_invalide/, 'BAP07'],
  [/mot_de_passe_faible/, '22023'],
  [/violates check constraint/i, '23514'],
]

export function codeSql(e: unknown): string | undefined {
  const code = (e as { code?: unknown } | null)?.code
  if (typeof code === 'string' && code) return code
  const message = e instanceof Error ? e.message : String(e ?? '')
  return PAR_MESSAGE.find(([motif]) => motif.test(message))?.[1]
}
