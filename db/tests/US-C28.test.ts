// US-C28 : signaler une zone de déchets — lieu, description, niveau de pollution.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_MES_SIGNALEMENTS, SQL_SIGNALER } from '../../src/lib/sql'
import { creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let camille: string
let pierre: string
let college: string

const signaler = (uid: string | null, auteur: string, lieu = 'Plage du Minou', description = 'Filets de pêche et bouteilles', niveau = 'moyen') =>
  en(db, uid, SQL_SIGNALER, [auteur, lieu, description, niveau])

beforeAll(async () => {
  db = await creerBase()
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  pierre = await creerUtilisateur(db, 'pierre@test.fr', { nom: 'Pierre' })
  college = await creerUtilisateur(db, 'college@test.fr', {
    nom: 'Collège', role: 'groupe', type_structure: 'ecole', nom_referent: 'Mme Kerbrat',
  })
})

describe('US-C28 — signaler une zone de déchets', () => {
  it('un citoyen signale : lieu, description, niveau ; date du jour, statut « nouveau »', async () => {
    await signaler(camille, camille)
    const [s] = await en<{ lieu: string; description: string; niveau_pollution: string; statut: string; date: Date }>(
      db, camille, SQL_MES_SIGNALEMENTS, [camille],
    )
    expect(s).toMatchObject({ lieu: 'Plage du Minou', description: 'Filets de pêche et bouteilles', niveau_pollution: 'moyen', statut: 'nouveau' })
    expect(Date.now() - s.date.getTime()).toBeLessThan(60_000)
  })

  it('un groupe peut aussi signaler', async () => {
    await signaler(college, college, 'Anse du Dellec', 'Sacs plastique dans les rochers', 'fort')
    expect(await en(db, college, SQL_MES_SIGNALEMENTS, [college])).toHaveLength(1)
  })

  it('chacun ne voit que ses signalements', async () => {
    expect(await en(db, pierre, SQL_MES_SIGNALEMENTS, [camille])).toEqual([])
    expect(await en(db, pierre, 'select * from public.signalements')).toEqual([])
  })

  it('impossible de signaler au nom d’un autre, ou en visiteur', async () => {
    await expect(signaler(pierre, camille)).rejects.toThrow(/row-level security/)
    await expect(signaler(null, camille)).rejects.toThrow(/permission denied/)
  })

  it('l’auteur ne choisit ni le statut ni la date', async () => {
    await expect(
      en(db, camille, `insert into public.signalements (auteur_id, lieu, description, niveau_pollution, statut)
                       values ($1, 'Brest', 'Déchets divers', 'faible', 'traite')`, [camille]),
    ).rejects.toThrow(/permission denied/)
    await expect(
      en(db, camille, `insert into public.signalements (auteur_id, lieu, description, niveau_pollution, date)
                       values ($1, 'Brest', 'Déchets divers', 'faible', now() - interval '1 year')`, [camille]),
    ).rejects.toThrow(/permission denied/)
  })

  it('la base refuse une saisie incomplète ou un niveau inconnu', async () => {
    await expect(signaler(camille, camille, 'B', 'Déchets')).rejects.toMatchObject({ code: '23514' })
    await expect(signaler(camille, camille, 'Brest', 'abc')).rejects.toMatchObject({ code: '23514' })
    await expect(signaler(camille, camille, 'Brest', 'Déchets divers', 'enorme')).rejects.toThrow(/invalid input value for enum/)
  })
})
