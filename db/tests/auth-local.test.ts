// Authentification locale (remplace Supabase Auth) : US-C01 / US-C02 côté base.
import { beforeAll, describe, expect, it } from 'vitest'
import { admin, creerBase, en, type Db } from './db'

let db: Db
const creer = (email: string, mdp: string, meta: object = { nom: 'Camille' }) =>
  admin<{ id: string }>(db, 'select auth.creer_utilisateur($1, $2, $3) as id', [email, mdp, meta])
const verifier = async (email: string, mdp: string) =>
  (await admin<{ id: string | null }>(db, 'select auth.verifier_identifiants($1, $2) as id', [email, mdp]))[0].id

beforeAll(async () => {
  db = await creerBase({ seed: true })
})

describe('auth locale — création de compte', () => {
  it('crée le compte, hache le mot de passe (bcrypt) et crée le profil', async () => {
    const [{ id }] = await creer('Camille@Exemple.fr', 'RadeDeBrest29')
    const [u] = await admin<{ email: string; encrypted_password: string }>(
      db,
      'select email, encrypted_password from auth.users where id = $1',
      [id],
    )
    expect(u.email).toBe('camille@exemple.fr')
    expect(u.encrypted_password).toMatch(/^\$2a\$/)
    expect(u.encrypted_password).not.toContain('RadeDeBrest29')
    const [p] = await admin(db, 'select nom, role from public.profils where id = $1', [id])
    expect(p).toEqual({ nom: 'Camille', role: 'citoyen' })
  })

  it('email unique, sans tenir compte de la casse', async () => {
    await expect(creer('CAMILLE@exemple.fr', 'AutreMotDePasse1')).rejects.toMatchObject({ code: '23505' })
  })

  it.each(['Court1A', 'sansmajuscule29', 'SANSMINUSCULE29', 'SansChiffreIci'])(
    'refuse le mot de passe faible « %s »',
    async (mdp) => {
      await expect(creer(`${mdp}@exemple.fr`, mdp)).rejects.toMatchObject({ code: '22023' })
    },
  )
})

describe('auth locale — connexion', () => {
  it('bons identifiants → id ; mauvais → null', async () => {
    expect(await verifier('camille@exemple.fr', 'RadeDeBrest29')).toMatch(/^[0-9a-f-]{36}$/)
    expect(await verifier(' CAMILLE@exemple.fr ', 'RadeDeBrest29')).not.toBeNull()
    expect(await verifier('camille@exemple.fr', 'mauvais')).toBeNull()
    expect(await verifier('inconnu@exemple.fr', 'RadeDeBrest29')).toBeNull()
  })

  it('les comptes de démo se connectent avec RadeDeBrest29', async () => {
    for (const email of ['rade-propre@example.org', 'mains-bleues@example.org', 'admin@example.org']) {
      expect(await verifier(email, 'RadeDeBrest29')).not.toBeNull()
    }
  })
})

describe('auth locale — isolement', () => {
  it('un utilisateur connecté ne lit pas auth.users et ne peut pas créer de compte en SQL', async () => {
    const uid = await verifier('camille@exemple.fr', 'RadeDeBrest29')
    await expect(en(db, uid, 'select email from auth.users')).rejects.toThrow(/permission denied/)
    await expect(
      en(db, uid, `select auth.creer_utilisateur('x@y.fr', 'RadeDeBrest29', '{}')`),
    ).rejects.toThrow(/permission denied/)
    await expect(en(db, null, `select auth.verifier_identifiants('x@y.fr', 'x')`)).rejects.toThrow(/permission denied/)
  })
})
