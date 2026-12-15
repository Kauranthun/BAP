import { Link } from 'react-router'
import { useAuth } from '../auth/contexte'
import type { MonInscription } from '../lib/api'
import { dateEtHeure } from '../lib/dates'

/** Liste d'inscriptions : chaque ligne mène au détail de l'action. */
export default function ListeInscriptions({ inscriptions }: { inscriptions: MonInscription[] }) {
  const { profil } = useAuth()
  return (
    <ul className="space-y-3">
      {inscriptions.map((i) => (
        <li key={i.id}>
          <Link
            to={`/actions/${i.action.id}`}
            className="block rounded-lg border border-slate-200 bg-white p-3 hover:border-sky-400"
          >
            <p className="font-semibold text-slate-900">{i.action.titre}</p>
            <p className="text-sm text-slate-600">
              {dateEtHeure(i.action.date)} · {i.action.lieu}
            </p>
            <p className="mt-1 text-sm">
              {i.presence_validee ? (
                <span className="font-medium text-emerald-700">Présence validée · +{i.points_gagnes} pts</span>
              ) : i.action.jour_j && (profil?.role === 'citoyen' || profil?.role === 'groupe') ? (
                <span className="font-semibold text-sky-700">Aujourd’hui : saisir le code de présence →</span>
              ) : i.action.terminee ? (
                <span className="text-slate-600">Présence non validée</span>
              ) : (
                <span className="text-sky-700">Inscrit</span>
              )}
              {i.nb_participants > 1 && <span className="text-slate-600"> · {i.nb_participants} participants</span>}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
