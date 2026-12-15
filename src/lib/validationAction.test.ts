import { describe, expect, it } from 'vitest'
import { verifierAction, type SaisieAction } from './validationAction'

const valide: SaisieAction = {
  titre: 'Nettoyage du Moulin Blanc',
  date: '2027-01-10',
  heure: '09:30',
  lieu: 'Brest',
  point_rdv: 'Parking',
  materiel: '',
  nb_places: '20',
}

describe('US-A01 — validation du formulaire de création', () => {
  it('accepte une saisie complète (matériel facultatif)', () => {
    expect(verifierAction(valide)).toEqual([])
  })

  it.each([
    ['titre', { titre: 'ab' }, 'Titre'],
    ['date', { date: '' }, 'Date'],
    ['heure', { heure: '' }, 'Heure'],
    ['lieu', { lieu: ' ' }, 'Lieu'],
    ['point_rdv', { point_rdv: '' }, 'Point de rendez-vous'],
    ['places à 0', { nb_places: '0' }, 'Nombre de places'],
    ['places décimales', { nb_places: '2.5' }, 'Nombre de places'],
    ['places > 500', { nb_places: '501' }, 'Nombre de places'],
  ])('refuse %s invalide', (_nom, modif, debut) => {
    const erreurs = verifierAction({ ...valide, ...modif })
    expect(erreurs).toHaveLength(1)
    expect(erreurs[0].startsWith(debut)).toBe(true)
  })
})
