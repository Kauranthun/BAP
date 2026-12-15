import authLocale from '../../db/auth-local.sql?raw'
import seed from '../../db/seed.sql?raw'

// Scripts SQL de la base locale, dans l'ordre : authentification locale, migrations, données de démo.
const migrations = import.meta.glob<string>('../../db/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export const SCRIPTS = [
  authLocale,
  ...Object.keys(migrations)
    .sort()
    .map((fichier) => migrations[fichier]),
  seed,
]

/** Empreinte du SQL : si le schéma change, une nouvelle base est créée (les anciennes données sont ignorées). */
function empreinte(texte: string): string {
  let h = 5381
  for (let i = 0; i < texte.length; i++) h = (h * 33) ^ texte.charCodeAt(i)
  return (h >>> 0).toString(36)
}

export const NOM_BASE = `bap-poc-v2-${empreinte(SCRIPTS.join('\n'))}`
