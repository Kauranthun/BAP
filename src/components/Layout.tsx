import { useState } from 'react'
import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth/contexte'
import { supabase } from '../lib/supabase'

export default function Layout() {
  const { session } = useAuth()
  const [deconnexion, setDeconnexion] = useState(false)

  async function seDeconnecter() {
    setDeconnexion(true)
    await supabase.auth.signOut()
    setDeconnexion(false)
  }

  return (
    <div className="min-h-svh bg-slate-50">
      <header className="bg-sky-900 px-4 py-3 text-white">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <Link to="/" className="text-lg font-bold">
            BAP
          </Link>
          {session ? (
            <button
              type="button"
              onClick={seDeconnecter}
              disabled={deconnexion}
              className="min-h-11 rounded-lg border border-white/40 px-3 text-sm font-medium hover:bg-white/10"
            >
              Se déconnecter
            </button>
          ) : (
            <Link to="/connexion" className="min-h-11 content-center text-sm font-medium underline">
              Se connecter
            </Link>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
