-- US-C06 : se désinscrire libère la place.
-- Seulement sa propre inscription, avant l'action, et tant que la présence n'est pas validée.
drop policy inscriptions_delete on public.inscriptions;
create policy inscriptions_delete on public.inscriptions
  for delete to authenticated
  using (
    profil_id = auth.uid()
    and not presence_validee
    and exists (select 1 from public.actions a where a.id = action_id and a.date > now())
  );
