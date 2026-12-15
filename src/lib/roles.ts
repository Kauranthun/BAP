import type { Role } from './types'

export interface LienNav {
  chemin: string
  libelle: string
}

/** Écrans accessibles par rôle (TECH-03). Le premier est la page d'accueil du rôle. */
export const ECRANS: Record<Role, LienNav[]> = {
  citoyen: [
    { chemin: '/actions', libelle: 'Actions' },
    { chemin: '/inscriptions', libelle: 'Inscriptions' },
    { chemin: '/signaler', libelle: 'Signaler' },
    { chemin: '/profil', libelle: 'Profil' },
  ],
  groupe: [
    { chemin: '/actions', libelle: 'Actions' },
    { chemin: '/inscriptions', libelle: 'Inscriptions' },
    { chemin: '/signaler', libelle: 'Signaler' },
    { chemin: '/profil', libelle: 'Groupe' },
  ],
  association: [
    { chemin: '/association', libelle: 'Mes actions' },
    { chemin: '/signalements', libelle: 'Signalements' },
  ],
  admin: [{ chemin: '/admin', libelle: 'Associations' }],
}

export const LIBELLE_ROLE: Record<Role, string> = {
  citoyen: 'Citoyen',
  groupe: 'Groupe',
  association: 'Association',
  admin: 'Administrateur',
}

export function accueilDuRole(role: Role): string {
  return ECRANS[role][0].chemin
}

/** Vrai si le rôle a le droit d'ouvrir ce chemin (ou une de ses sous-pages). */
export function peutAcceder(role: Role, chemin: string): boolean {
  return ECRANS[role].some((e) => chemin === e.chemin || chemin.startsWith(`${e.chemin}/`))
}
