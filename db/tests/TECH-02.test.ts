// TECH-02 : les 4 tables existent, RLS active, droits conformes aux règles métier.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, creerUtilisateur, en, type Db } from './db'

let db: Db
let citoyen: string
let autreCitoyen: string
let asso: string
let actionId: string

beforeAll(async () => {
  db = await creerBase()
  citoyen = await creerUtilisateur(db, 'camille@test.fr', { nom: 'Camille' })
  autreCitoyen = await creerUtilisateur(db, 'yann@test.fr', { nom: 'Yann' })
  asso = await creerUtilisateur(db, 'asso@test.fr', { nom: 'Asso Rade', role: 'association' })
  await admin(db, 'update public.profils set association_validee = true where id = $1', [asso])
  const [a] = await admin<{ id: string }>(
    db,
    `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places, code_presence)
     values ($1, 'Plage propre', now() + interval '3 days', 'Plouzané', 'Parking', 10, 'SECRET') returning id`,
    [asso],
  )
  actionId = a.id
})

describe('TECH-02 — structure', () => {
  it('les 4 tables existent avec la RLS activée', async () => {
    const rows = await admin<{ relname: string; relrowsecurity: boolean }>(
      db,
      `select relname, relrowsecurity from pg_class
       where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`,
    )
    expect(rows).toEqual([
      { relname: 'actions', relrowsecurity: true },
      { relname: 'inscriptions', relrowsecurity: true },
      { relname: 'profils', relrowsecurity: true },
      { relname: 'signalements', relrowsecurity: true },
    ])
  })

  it("l'inscription crée un profil citoyen non validé", async () => {
    const [p] = await admin(db, 'select nom, role, association_validee from public.profils where id = $1', [citoyen])
    expect(p).toEqual({ nom: 'Camille', role: 'citoyen', association_validee: false })
  })

  it('impossible de se déclarer admin à l’inscription', async () => {
    const id = await creerUtilisateur(db, 'pirate@test.fr', { nom: 'Pirate', role: 'admin' })
    const [p] = await admin<{ role: string }>(db, 'select role from public.profils where id = $1', [id])
    expect(p.role).toBe('citoyen')
  })

  it('un groupe sans type ni référent est refusé', async () => {
    await expect(creerUtilisateur(db, 'groupe@test.fr', { nom: 'Classe', role: 'groupe' })).rejects.toThrow()
  })

  it('contrainte unique (profil_id, action_id)', async () => {
    await admin(db, 'insert into public.inscriptions (profil_id, action_id) values ($1, $2)', [autreCitoyen, actionId])
    await expect(
      admin(db, 'insert into public.inscriptions (profil_id, action_id) values ($1, $2)', [autreCitoyen, actionId]),
    ).rejects.toThrow(/inscriptions_unique/)
  })
})

describe('TECH-02 — RLS', () => {
  it('un visiteur anonyme ne lit rien', async () => {
    for (const t of ['profils', 'actions', 'inscriptions', 'signalements']) {
      await expect(en(db, null, `select * from public.${t}`)).rejects.toThrow(/permission denied/)
    }
  })

  it('un citoyen ne lit que son propre profil', async () => {
    const rows = await en<{ id: string }>(db, citoyen, 'select id from public.profils')
    expect(rows.map((r) => r.id)).toEqual([citoyen])
  })

  it('un citoyen ne peut pas changer son rôle ni se valider', async () => {
    await expect(en(db, citoyen, `update public.profils set role = 'admin' where id = $1`, [citoyen])).rejects.toThrow(
      /permission denied/,
    )
    await expect(
      en(db, citoyen, 'update public.profils set association_validee = true where id = $1', [citoyen]),
    ).rejects.toThrow(/permission denied/)
  })

  it('un citoyen peut changer son nom mais pas celui d’un autre', async () => {
    await en(db, citoyen, `update public.profils set nom = 'Camille B.' where id = $1`, [autreCitoyen])
    const [autre] = await admin<{ nom: string }>(db, 'select nom from public.profils where id = $1', [autreCitoyen])
    expect(autre.nom).toBe('Yann')
    await en(db, citoyen, `update public.profils set nom = 'Camille B.' where id = $1`, [citoyen])
    const [moi] = await admin<{ nom: string }>(db, 'select nom from public.profils where id = $1', [citoyen])
    expect(moi.nom).toBe('Camille B.')
  })

  it('un citoyen lit les actions mais jamais le code de présence', async () => {
    const rows = await en(db, citoyen, 'select id, titre from public.actions')
    expect(rows).toHaveLength(1)
    await expect(en(db, citoyen, 'select code_presence from public.actions')).rejects.toThrow(/permission denied/)
  })

  it('un citoyen ne peut pas publier d’action', async () => {
    await expect(
      en(
        db,
        citoyen,
        `insert into public.actions (association_id, titre, date, lieu, point_rdv, nb_places)
         values ($1, 'Fausse', now(), 'Brest', 'Ici', 5)`,
        [citoyen],
      ),
    ).rejects.toThrow(/row-level security/)
  })

  it('un citoyen ne voit que ses inscriptions et ne peut pas s’attribuer de points', async () => {
    expect(await en(db, citoyen, 'select * from public.inscriptions')).toEqual([])
    await expect(
      en(db, citoyen, 'insert into public.inscriptions (profil_id, action_id, points_gagnes) values ($1, $2, 999)', [
        citoyen,
        actionId,
      ]),
    ).rejects.toThrow(/permission denied/)
    await expect(
      en(db, citoyen, 'insert into public.inscriptions (profil_id, action_id) values ($1, $2)', [autreCitoyen, actionId]),
    ).rejects.toThrow(/row-level security/)
    await expect(
      en(db, citoyen, 'insert into public.inscriptions (profil_id, action_id, nb_participants) values ($1, $2, 3)', [
        citoyen,
        actionId,
      ]),
    ).rejects.toThrow(/row-level security/)
  })

  it('l’association voit les inscriptions de ses actions', async () => {
    const rows = await en<{ profil_id: string }>(db, asso, 'select profil_id from public.inscriptions')
    expect(rows.map((r) => r.profil_id)).toEqual([autreCitoyen])
  })

  it('signalements : l’auteur voit les siens, l’association voit tout et traite', async () => {
    await en(
      db,
      citoyen,
      `insert into public.signalements (auteur_id, lieu, description, niveau_pollution)
       values ($1, 'Moulin Blanc', 'Filets échoués', 'fort')`,
      [citoyen],
    )
    expect(await en(db, autreCitoyen, 'select * from public.signalements')).toEqual([])
    await expect(en(db, citoyen, `update public.signalements set statut = 'traite'`)).resolves.toEqual([])
    const [avant] = await admin<{ statut: string }>(db, 'select statut from public.signalements')
    expect(avant.statut).toBe('nouveau')
    await en(db, asso, `update public.signalements set statut = 'traite'`)
    const [apres] = await admin<{ statut: string }>(db, 'select statut from public.signalements')
    expect(apres.statut).toBe('traite')
  })
})
