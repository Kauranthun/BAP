import { Link, NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/contexte'
import { deconnecter } from '../lib/api'
import { ECRANS, LIBELLE_ROLE } from '../lib/roles'

export default function Layout() {
  const { session, profil } = useAuth()
  return (
    <div className="min-h-svh bg-slate-50">
      <header className="bg-sky-900 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 pb-3">
          <Link to="/" className="min-h-11 content-center text-lg font-bold">
            BAP
            {profil && <span className="ml-2 text-xs font-normal text-sky-200">{LIBELLE_ROLE[profil.role]}</span>}
          </Link>
          {session ? (
            <button
              type="button"
              onClick={deconnecter}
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
        {profil && ECRANS[profil.role].length > 0 && (
          <nav aria-label="Navigation principale" className="mx-auto flex max-w-md gap-1">
            {ECRANS[profil.role].map((e) => (
              <NavLink
                key={e.chemin}
                to={e.chemin}
                className={({ isActive }) =>
                  `min-h-11 flex-1 content-center rounded-t-lg text-center text-sm font-semibold ${
                    isActive ? 'bg-slate-50 text-sky-900' : 'text-sky-100 hover:bg-white/10'
                  }`
                }
              >
                {e.libelle}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-md px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
    </div>
  )
}
