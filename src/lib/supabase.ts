import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const cleAnon = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Faux si .env.local (ou les variables Vercel) ne sont pas renseignés. */
export const supabaseConfigure = Boolean(url && cleAnon)

// Clé publique « anon » uniquement : la clé service_role ne doit jamais être utilisée côté front.
export const supabase = createClient(url ?? 'http://localhost:54321', cleAnon ?? 'cle-absente')
