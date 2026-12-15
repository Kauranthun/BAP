import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { Link } from 'react-router'

export function Champ({
  label,
  aide,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; aide?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-800">{label}</span>
      <input
        {...props}
        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
      />
      {aide && <span className="mt-1 block text-xs text-slate-600">{aide}</span>}
    </label>
  )
}

export function Bouton({
  variante = 'principal',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: 'principal' | 'secondaire' }) {
  const styles =
    variante === 'principal'
      ? 'bg-sky-700 text-white hover:bg-sky-800 disabled:bg-slate-400'
      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:text-slate-400'
  return (
    <button
      {...props}
      className={`min-h-12 w-full rounded-lg px-4 py-3 text-base font-semibold transition-colors ${styles} ${className}`}
    />
  )
}

export function Alerte({ type, children }: { type: 'erreur' | 'succes' | 'info'; children: ReactNode }) {
  const styles = {
    erreur: 'border-red-300 bg-red-50 text-red-800',
    succes: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    info: 'border-sky-300 bg-sky-50 text-sky-800',
  }[type]
  return (
    <p role={type === 'erreur' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2 text-sm ${styles}`}>
      {children}
    </p>
  )
}

export function Chargement() {
  return <p className="py-10 text-center text-slate-600">Chargement…</p>
}

export function Titre({ children }: { children: ReactNode }) {
  return <h1 className="mb-4 text-2xl font-bold text-sky-900">{children}</h1>
}

export function ZoneTexte({
  label,
  aide,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; aide?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-800">{label}</span>
      <textarea
        rows={3}
        {...props}
        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
      />
      {aide && <span className="mt-1 block text-xs text-slate-600">{aide}</span>}
    </label>
  )
}

/** Lien stylé comme un bouton principal (navigation). */
export function LienBouton({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="block min-h-12 w-full rounded-lg bg-sky-700 px-4 py-3 text-center text-base font-semibold text-white hover:bg-sky-800"
    >
      {children}
    </Link>
  )
}
