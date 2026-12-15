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

/** Ligne de la vue `actions_a_venir` (US-C03). */
export interface ActionAVenir {
  id: string
  association_id: string
  titre: string
  date: string
  lieu: string
  point_rdv: string
  materiel: string
  nb_places: number
  places_restantes: number
}

/** Détail d'une action (US-C04). */
export interface DetailAction {
  id: string
  association_id: string
  titre: string
  date: string
  lieu: string
  point_rdv: string
  materiel: string
  nb_places: number
  places_restantes: number
  terminee: boolean
  /** L'action a lieu aujourd'hui (heure de Paris) : jour de saisie du code de présence (US-C07). */
  jour_j: boolean
  /** Mon inscription à cette action (null si je ne suis pas inscrit). */
  mon_inscription_id: string | null
  mes_participants: number | null
  ma_presence_validee: boolean
  /** Points gagnés à cette action (TECH-04). */
  mes_points: number
}
