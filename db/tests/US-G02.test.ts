// US-G02 : inscrire un groupe avec N participants — N places réservées ; refus si insuffisant.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_DESINSCRIRE, SQL_INSCRIRE, SQL_INSCRITS_ACTION, SQL_MES_INSCRIPTIONS } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let asso: string
let college: string
let entreprise: string
let action: string // 20 places

const places = async () => (await admin<{ n: number }>(db, 'select public.places_restantes($1) as n', [action]))[0].n
const inscrire = (uid: string, n: number) => en(db, uid, SQL_INSCRIRE, [uid, action, n])

beforeAll(async () => {
  db = await creerBase()
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  await admin(db, 'update public.profils set association_validee = true where id = $1', [asso])
  const groupe = (email: string, nom: string, type: string) =>
    creerUtilisateur(db, email, { nom, role: 'groupe', type_structure: type, nom_referent: 'Réf. Test' })
  college = await groupe('college@test.fr', 'Collège', 'ecole')
  entreprise = await groupe('entreprise@test.fr', 'Entreprise', 'entreprise')
  action = (
    await admin<{ id: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, 'Plage', now() + interval '5 days', 'Brest', 'Ici', 20) returning id`,
      [asso],
    )
  )[0].id
})

describe('US-G02 — inscrire un groupe avec N participants', () => {
  it('N places sont réservées', async () => {
    await inscrire(college, 12)
    expect(await places()).toBe(8)
    const [i] = await en<{ nb_participants: number }>(db, college, SQL_MES_INSCRIPTIONS, [college])
    expect(i.nb_participants).toBe(12)
  })

  it('refus si les places ne suffisent pas, sans rien réserver', async () => {
    await expect(inscrire(entreprise, 9)).rejects.toMatchObject({ code: 'BAP01' })
    expect(await places()).toBe(8)
    expect(await en(db, entreprise, SQL_MES_INSCRIPTIONS, [entreprise])).toEqual([])
  })

  it('un groupe peut prendre exactement les places restantes', async () => {
    await inscrire(entreprise, 8)
    expect(await places()).toBe(0)
  })

  it('l’association voit le groupe avec son nombre de participants', async () => {
    const rows = await en<{ nom: string; nb_participants: number }>(db, asso, SQL_INSCRITS_ACTION, [action])
    expect(rows.map((r) => [r.nom, r.nb_participants])).toEqual([
      ['Collège', 12],
      ['Entreprise', 8],
    ])
  })

  it('la désinscription du groupe libère ses N places', async () => {
    const [i] = await en<{ id: string }>(db, entreprise, SQL_MES_INSCRIPTIONS, [entreprise])
    await en(db, entreprise, SQL_DESINSCRIRE, [i.id, entreprise])
    expect(await places()).toBe(8)
  })

  it('0 participant est refusé', async () => {
    await expect(inscrire(entreprise, 0)).rejects.toMatchObject({ code: '23514' })
  })

  it('ni une association ni un admin ne peuvent inscrire de participants', async () => {
    await expect(inscrire(asso, 2)).rejects.toThrow(/row-level security/)
  })
})
