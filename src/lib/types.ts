export type Role = 'citoyen' | 'association' | 'groupe' | 'admin'
export type TypeStructure = 'ecole' | 'entreprise'

export interface Profil {
  id: string
  nom: string
  role: Role
  type_structure: TypeStructure | null
  nom_referent: string | null
  association_validee: boolean
}

/** Colonnes lisibles de `profils` (à passer à `select`). */
export const COLONNES_PROFIL = 'id, nom, role, type_structure, nom_referent, association_validee'
