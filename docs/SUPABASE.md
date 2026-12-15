# Mise en route Supabase (étapes manuelles)

1. **Créer le projet** : supabase.com > New project (région *West EU – Paris*), noter le mot de passe de la base dans un gestionnaire de mots de passe.
2. **Appliquer le schéma** : SQL Editor > New query, coller puis exécuter **dans l'ordre** :
   1. `supabase/migrations/20261215000100_modele_donnees.sql`
   2. `supabase/migrations/20261215000200_actions_a_venir.sql`
   3. `supabase/seed.sql` (données de démo)
3. **Réglages Auth** (Authentication > Sign In / Providers > Email) :
   - *Confirm email* : **désactivé** (PoC, voir DECISIONS.md)
   - *Minimum password length* : **12** ; *Password requirements* : **Lowercase, uppercase letters and digits**
4. **URL du site** (Authentication > URL Configuration) : *Site URL* = l'URL Vercel de production.
5. **Clés** (Project Settings > API) : copier *Project URL* et la clé **anon / publishable** (jamais `service_role`) :
   - en local : `.env.local` (copie de `.env.example`)
   - sur Vercel : Settings > Environment Variables > `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, puis **Redeploy**
6. **Compte admin** : créer un compte via `/inscription`, puis en SQL :
   ```sql
   update public.profils set role = 'admin'
   where id = (select id from auth.users where email = 'votre-email');
   ```
7. **Contrôle** : Advisors > Security Advisor ne doit signaler aucune table sans RLS.
