import { Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="min-h-svh bg-slate-50">
      <header className="bg-sky-900 px-4 py-3 text-white">
        <p className="mx-auto max-w-md text-lg font-bold">BAP · Brigade anti-plastique</p>
      </header>
      <main className="mx-auto max-w-md px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
