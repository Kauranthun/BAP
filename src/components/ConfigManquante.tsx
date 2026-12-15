export default function ConfigManquante() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="mb-3 text-xl font-bold text-red-800">Configuration Supabase manquante</h1>
      <p className="text-slate-700">
        Copiez <code>.env.example</code> en <code>.env.local</code> et renseignez <code>VITE_SUPABASE_URL</code> et{' '}
        <code>VITE_SUPABASE_ANON_KEY</code> (ou les variables d’environnement Vercel), puis relancez.
      </p>
    </main>
  )
}
