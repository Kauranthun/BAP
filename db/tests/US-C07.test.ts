// US-C07 : saisir le code de présence — jour J uniquement, une fois, inscrit seulement.
import { beforeAll, describe, expect, it } from 'vitest'
import { SQL_DETAIL_ACTION, SQL_MES_INSCRIPTIONS, SQL_VALIDER_PRESENCE } from '../../src/lib/sql'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let asso: string
let camille: string
let pierre: string
let college: string
const actions: Record<string, { id: string; code: string }> = {}

// Instant « AAAA-MM-JJ HH:MM » heure de Paris, décalé de n jours par rapport à aujourd'hui (Paris).
const paris = (jours: number, heure: string) =>
  `((now() at time zone 'Europe/Paris')::date + ${jours} + time '${heure}') at time zone 'Europe/Paris'`

const valider = (uid: string | null, cle: string, code = actions[cle].code) =>
  en(db, uid, SQL_VALIDER_PRESENCE, [actions[cle].id, code])
const presence = async (uid: string, cle: string) =>
  (
    await admin<{ p: boolean }>(
      db, 'select presence_validee as p from public.inscriptions where profil_id = $1 and action_id = $2',
      [uid, actions[cle].id],
    )
  )[0]?.p

beforeAll(async () => {
  db = await creerBase()
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso', role: 'association' })
  camille = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  pierre = await creerUtilisateur(db, 'pierre@test.fr', { nom: 'Pierre' })
  college = await creerUtilisateur(db, 'college@test.fr', {
    nom: 'Collège', role: 'groupe', type_structure: 'ecole', nom_referent: 'Mme Kerbrat',
  })
  const quand = {
    aujourdhui: paris(0, '12:00'),
    minuit30: paris(0, '00:30'), // la veille en UTC : piège du fuseau
    hier2330: paris(-1, '23:30'), // aujourd'hui en UTC l'hiver
    demain: paris(1, '12:00'),
    hier: paris(-1, '12:00'),
  }
  for (const [cle, expr] of Object.entries(quand)) {
    const [a] = await admin<{ id: string; code_presence: string }>(
      db,
      `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
       values ($1, $2, ${expr}, 'Brest', 'Ici', 30) returning id, code_presence`,
      [asso, cle],
    )
    actions[cle] = { id: a.id, code: a.code_presence }
    // Inscriptions posées directement (les actions du jour ou passées ne sont plus ouvertes à l'inscription).
    for (const [uid, n] of [[camille, 1], [college, 5]] as const)
      await admin(db, 'insert into public.inscriptions (profil_id, action_id, nb_participants) values ($1, $2, $3)', [
        uid, a.id, n,
      ])
  }
})

describe('US-C07 — saisir le code de présence', () => {
  it('le détail et mes inscriptions indiquent le jour J (heure de Paris)', async () => {
    const jourJ = async (cle: string) =>
      (await en<{ jour_j: boolean }>(db, camille, SQL_DETAIL_ACTION, [actions[cle].id]))[0].jour_j
    expect(await jourJ('aujourdhui')).toBe(true)
    expect(await jourJ('minuit30')).toBe(true)
    expect(await jourJ('hier2330')).toBe(false)
    expect(await jourJ('demain')).toBe(false)
    const mes = await en<{ titre: string; jour_j: boolean }>(db, camille, SQL_MES_INSCRIPTIONS, [camille])
    expect(mes.filter((m) => m.jour_j).map((m) => m.titre).sort()).toEqual(['aujourdhui', 'minuit30'])
  })

  it('un mauvais code est refusé, la présence reste non validée', async () => {
    await expect(valider(camille, 'aujourdhui', 'ZZZZZZ')).rejects.toMatchObject({ code: 'BAP04' })
    expect(await presence(camille, 'aujourdhui')).toBe(false)
  })

  it('le code d’une autre action est refusé', async () => {
    await expect(valider(camille, 'aujourdhui', actions.demain.code)).rejects.toMatchObject({ code: 'BAP04' })
  })

  it('le bon code valide la présence, saisi en minuscules et avec espaces', async () => {
    const saisi = ` ${actions.aujourdhui.code.slice(0, 3).toLowerCase()} ${actions.aujourdhui.code.slice(3)} `
    await valider(camille, 'aujourdhui', saisi)
    expect(await presence(camille, 'aujourdhui')).toBe(true)
    const [d] = await en<{ ma_presence_validee: boolean }>(db, camille, SQL_DETAIL_ACTION, [actions.aujourdhui.id])
    expect(d.ma_presence_validee).toBe(true)
  })

  it('une seule fois par inscrit', async () => {
    await expect(valider(camille, 'aujourdhui')).rejects.toMatchObject({ code: 'BAP05' })
  })

  it('jour J uniquement : refus la veille et le lendemain', async () => {
    await expect(valider(camille, 'demain')).rejects.toMatchObject({ code: 'BAP03' })
    await expect(valider(camille, 'hier')).rejects.toMatchObject({ code: 'BAP03' })
  })

  it('le jour J est celui de Paris, pas celui d’UTC', async () => {
    await valider(camille, 'minuit30')
    expect(await presence(camille, 'minuit30')).toBe(true)
    await expect(valider(camille, 'hier2330')).rejects.toMatchObject({ code: 'BAP03' })
  })

  it('inscrit seulement : un citoyen non inscrit est refusé, même avec le bon code', async () => {
    await expect(valider(pierre, 'aujourdhui')).rejects.toMatchObject({ code: 'BAP02' })
  })

  it('un groupe ne passe pas par ce code (présence de groupe : US-G03)', async () => {
    await expect(valider(college, 'aujourdhui')).rejects.toMatchObject({ code: 'BAP06' })
    await expect(valider(asso, 'aujourdhui')).rejects.toMatchObject({ code: 'BAP06' })
  })

  it('un visiteur anonyme est refusé', async () => {
    await expect(valider(null, 'aujourdhui')).rejects.toThrow(/permission denied/)
  })

  it('le citoyen ne peut pas valider sa présence en écrivant directement dans la table', async () => {
    await expect(
      en(db, pierre, 'update public.inscriptions set presence_validee = true where profil_id = $1', [pierre]),
    ).rejects.toThrow(/permission denied/)
  })
})
