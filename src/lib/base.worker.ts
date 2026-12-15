// Worker de la base locale : un seul onglet (le « leader ») exécute PGlite et détient IndexedDB ;
// les autres onglets lui envoient leurs requêtes. Sans cela, deux onglets ouverts s'écraseraient leurs données.
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { worker } from '@electric-sql/pglite/worker'
import { NOM_BASE, SCRIPTS } from './scripts'

worker({
  async init() {
    const db = await PGlite.create(`idb://${NOM_BASE}`, { extensions: { pgcrypto } })
    const { rows } = await db.query<{ prete: boolean }>(`select to_regclass('public.profils') is not null as prete`)
    if (!rows[0].prete) {
      await db.transaction(async (tx) => {
        for (const script of SCRIPTS) await tx.exec(script)
      })
    }
    return db
  },
})
