import { useState } from 'react'
import { reinitialiserBase } from '../lib/base'

/** PoC local : efface les données du navigateur et recharge les données de démo (2 clics). */
export default function Reinitialiser() {
  const [confirmer, setConfirmer] = useState(false)
  return (
    <button
      type="button"
      onClick={() => (confirmer ? void reinitialiserBase() : setConfirmer(true))}
      className={`min-h-11 text-sm underline ${confirmer ? 'font-semibold text-red-700' : 'text-slate-500'}`}
    >
      {confirmer ? 'Confirmer : effacer toutes les données locales' : 'Réinitialiser les données de démo'}
    </button>
  )
}
