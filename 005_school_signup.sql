-- =====================================================================
-- Mise à jour 5 : inscription des auto-écoles (demande validée par l'administrateur)
-- À exécuter dans Supabase > SQL Editor (après 004). Peut être relancé sans danger.
-- =====================================================================

alter table public.profiles add column if not exists account_type text not null default 'student';
alter table public.profiles add column if not exists requested_school_name text not null default '';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_account_type_check') then
    alter table public.profiles add constraint profiles_account_type_check check (account_type in ('student', 'school'));
  end if;
end $$;

-- À l'inscription : élève (par défaut) ou demande d'auto-école (nom de l'auto-école + directeur = nom du compte)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid;
  v_type text := case when new.raw_user_meta_data ->> 'account_type' = 'school' then 'school' else 'student' end;
  v_name text := left(btrim(coalesce(new.raw_user_meta_data ->> 'school_name', '')), 120);
begin
  begin
    v_school := nullif(new.raw_user_meta_data ->> 'school_id', '')::uuid;
  exception when others then
    v_school := null;
  end;
  if v_type = 'school' or (v_school is not null and not exists (select 1 from public.schools where id = v_school)) then
    v_school := null;
  end if;
  if v_type = 'school' and char_length(v_name) < 2 then
    v_type := 'student';
    v_name := '';
  end if;

  insert into public.profiles (id, email, display_name, school_id, account_type, requested_school_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'display_name',
                  new.raw_user_meta_data ->> 'full_name',
                  new.raw_user_meta_data ->> 'name', ''), 80),
    v_school,
    v_type,
    case when v_type = 'school' then v_name else '' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

notify pgrst, 'reload schema';
