-- =====================================================================
-- TROPTOP Code Bénin — schéma Supabase
-- À coller dans : Supabase > SQL Editor > New query > Run
-- Équivalent des règles Firestore + de la collection users/progress/accessCodes.
-- ATTENTION : l'adresse administrateur est écrite dans is_admin() ci-dessous.
-- =====================================================================

-- ---------- Tables ----------

create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  email             text not null,
  display_name      text not null default '',
  status            text not null default 'pending' check (status in ('pending', 'active', 'revoked')),
  created_at        timestamptz not null default now(),
  activated_at      timestamptz,
  code_generated_at timestamptz
);

create table if not exists public.progress (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  state         jsonb not null default '{}'::jsonb,
  updated_at_ms bigint not null default 0
);

-- Codes d'accès : seul un hachage est conservé. Aucune policy => inaccessible depuis l'application.
create table if not exists public.access_codes (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  hash       text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  attempts   int not null default 0,
  used       boolean not null default false,
  used_at    timestamptz,
  created_by uuid
);

-- ---------- Création automatique du profil à l'inscription ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'display_name',
                  new.raw_user_meta_data ->> 'full_name',
                  new.raw_user_meta_data ->> 'name', ''), 80)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profils des comptes déjà existants (si vous avez créé des comptes avant ce script)
insert into public.profiles (id, email, display_name)
select u.id,
       coalesce(u.email, ''),
       left(coalesce(u.raw_user_meta_data ->> 'display_name',
                     u.raw_user_meta_data ->> 'full_name',
                     u.raw_user_meta_data ->> 'name', ''), 80)
from auth.users u
on conflict (id) do nothing;

-- ---------- Fonctions utilitaires pour les règles de sécurité ----------

-- Administrateur : adresse EXACTE et VÉRIFIÉE (connexion Google, ou email confirmé).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and lower(u.email) = 'troptoptech@gmail.com'
      and u.email_confirmed_at is not null
  );
$$;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.status = 'active'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_active_user() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_active_user() to authenticated;

-- ---------- Sécurité (Row Level Security) ----------

alter table public.profiles    enable row level security;
alter table public.progress    enable row level security;
alter table public.access_codes enable row level security;

-- Profils : chacun lit le sien, l'administrateur lit tout.
-- Aucune policy d'écriture : seules les Edge Functions (clé service_role) modifient les profils.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- Progression : uniquement son propriétaire, et seulement si le compte est actif (ou administrateur).
drop policy if exists "progress_owner_active" on public.progress;
create policy "progress_owner_active" on public.progress
  for all to authenticated
  using (user_id = auth.uid() and (public.is_admin() or public.is_active_user()))
  with check (user_id = auth.uid() and (public.is_admin() or public.is_active_user()));

-- access_codes : aucune policy => aucun accès depuis l'application.
revoke all on public.access_codes from anon, authenticated;
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke all on public.profiles from anon;
revoke all on public.progress from anon;

-- =====================================================================
-- Auto-écoles, lots de codes, activation (fusion de migrations/002_schools.sql)
-- =====================================================================

-- ---------- Tables ----------

create table if not exists public.schools (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 120),
  owner_id   uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists school_id uuid references public.schools (id) on delete set null;
alter table public.profiles add column if not exists redeem_fails int not null default 0;
create index if not exists profiles_school_idx on public.profiles (school_id);

-- Lots de codes : le gérant doit pouvoir les distribuer, ils sont donc lisibles par lui (et l'admin).
create table if not exists public.school_codes (
  code       text primary key,                 -- forme normalisée : TROPXXXXXXXX
  school_id  uuid not null references public.schools (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_by    uuid references auth.users (id) on delete set null,
  used_at    timestamptz
);
create index if not exists school_codes_school_idx on public.school_codes (school_id);

-- ---------- Fonctions pour les règles de sécurité (security definer : pas de récursion RLS) ----------

create or replace function public.my_school_id()
returns uuid language sql stable security definer set search_path = public as $$
  select school_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_school_manager(p_school uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.schools s where s.id = p_school and s.owner_id = auth.uid());
$$;

create or replace function public.manages_student(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.profiles p
    join public.schools s on s.id = p.school_id
    where p.id = p_user and s.owner_id = auth.uid()
  );
$$;

revoke execute on function public.my_school_id() from public, anon;
revoke execute on function public.is_school_manager(uuid) from public, anon;
revoke execute on function public.manages_student(uuid) from public, anon;
grant execute on function public.my_school_id() to authenticated;
grant execute on function public.is_school_manager(uuid) to authenticated;
grant execute on function public.manages_student(uuid) to authenticated;

-- ---------- Sécurité (RLS) ----------

alter table public.schools      enable row level security;
alter table public.school_codes enable row level security;

drop policy if exists "schools_select" on public.schools;
create policy "schools_select" on public.schools
  for select to authenticated
  using (owner_id = auth.uid() or id = public.my_school_id() or public.is_admin());

drop policy if exists "school_codes_select" on public.school_codes;
create policy "school_codes_select" on public.school_codes
  for select to authenticated
  using (public.is_admin() or public.is_school_manager(school_id));

-- Le gérant lit les profils de SES élèves (en plus du sien) ; l'admin lit tout.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.manages_student(id));

-- Le gérant lit la progression de SES élèves (lecture seule).
drop policy if exists "progress_manager_read" on public.progress;
create policy "progress_manager_read" on public.progress
  for select to authenticated
  using (public.manages_student(user_id));

revoke all on public.schools      from anon;
revoke all on public.school_codes from anon;
revoke insert, update, delete on public.schools      from authenticated;
revoke insert, update, delete on public.school_codes from authenticated;

-- ---------- Activation d'un code (personnel OU lot d'auto-école), de façon atomique ----------

drop function if exists public.redeem_access_code(uuid, text);

create or replace function public.redeem_access_code(p_user uuid, p_hash text, p_code text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_fails int;
  c  public.access_codes%rowtype;
  sc public.school_codes%rowtype;
  v_attempts int;
begin
  select status, redeem_fails into v_status, v_fails from public.profiles where id = p_user for update;
  if not found then return jsonb_build_object('result', 'no_profile'); end if;
  if v_status = 'active'  then return jsonb_build_object('result', 'ok'); end if;
  if v_status = 'revoked' then return jsonb_build_object('result', 'revoked'); end if;
  if v_fails >= 10 then return jsonb_build_object('result', 'too_many'); end if;

  -- 1) Code d'un lot d'auto-école
  if p_code is not null then
    select * into sc from public.school_codes where code = p_code for update;
    if found then
      if sc.used_by is not null then return jsonb_build_object('result', 'used'); end if;
      if sc.expires_at < now()  then return jsonb_build_object('result', 'expired'); end if;
      update public.school_codes set used_by = p_user, used_at = now() where code = p_code;
      update public.profiles
         set status = 'active', activated_at = now(), school_id = sc.school_id, redeem_fails = 0
       where id = p_user;
      return jsonb_build_object('result', 'ok');
    end if;
  end if;

  -- 2) Code personnel généré par l'administrateur
  select * into c from public.access_codes where user_id = p_user for update;
  if not found then
    update public.profiles set redeem_fails = redeem_fails + 1 where id = p_user;
    return jsonb_build_object('result', 'invalid');
  end if;
  if c.used then return jsonb_build_object('result', 'used'); end if;
  if c.expires_at < now() then return jsonb_build_object('result', 'expired'); end if;
  if c.attempts >= 5 then return jsonb_build_object('result', 'too_many'); end if;

  if c.hash <> p_hash then
    v_attempts := c.attempts + 1;
    update public.access_codes set attempts = v_attempts where user_id = p_user;
    update public.profiles set redeem_fails = redeem_fails + 1 where id = p_user;
    return jsonb_build_object('result', 'wrong', 'remaining', 5 - v_attempts);
  end if;

  update public.access_codes set used = true, used_at = now() where user_id = p_user;
  update public.profiles set status = 'active', activated_at = now(), redeem_fails = 0 where id = p_user;
  return jsonb_build_object('result', 'ok');
end;
$$;

revoke execute on function public.redeem_access_code(uuid, text, text) from public, anon, authenticated;
grant execute on function public.redeem_access_code(uuid, text, text) to service_role;

notify pgrst, 'reload schema';

-- =====================================================================
-- Mise à jour 3 : choix de l'auto-école à l'inscription, codes liés à l'auto-école, attribution par le moniteur
-- À exécuter UNE fois dans Supabase > SQL Editor (après 002_schools.sql). Peut être relancé sans danger.
-- =====================================================================

alter table public.school_codes add column if not exists reserved_for uuid references auth.users (id) on delete set null;

-- Liste publique (nom + id uniquement) pour le menu « Mon auto-école » du formulaire d'inscription.
create or replace function public.list_schools()
returns table (id uuid, name text)
language sql stable security definer set search_path = public as $$
  select s.id, s.name from public.schools s order by s.name;
$$;
revoke execute on function public.list_schools() from public;
grant execute on function public.list_schools() to anon, authenticated;

-- L'élève choisit (ou change) son auto-école tant que son compte n'est pas activé.
create or replace function public.set_my_school(p_school uuid)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_school is not null and not exists (select 1 from public.schools where id = p_school) then
    raise exception 'unknown school';
  end if;
  update public.profiles set school_id = p_school
   where id = auth.uid() and status = 'pending';
end;
$$;
revoke execute on function public.set_my_school(uuid) from public, anon;
grant execute on function public.set_my_school(uuid) to authenticated;

-- À l'inscription : prise en compte de l'auto-école choisie (si elle existe).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school uuid;
begin
  begin
    v_school := nullif(new.raw_user_meta_data ->> 'school_id', '')::uuid;
  exception when others then
    v_school := null;
  end;
  if v_school is not null and not exists (select 1 from public.schools where id = v_school) then
    v_school := null;
  end if;

  insert into public.profiles (id, email, display_name, school_id)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'display_name',
                  new.raw_user_meta_data ->> 'full_name',
                  new.raw_user_meta_data ->> 'name', ''), 80),
    v_school
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Activation d'un code : un élève rattaché à une auto-école ne peut utiliser que SES codes
-- (ou un code personnel donné par l'administrateur, qui peut le donner à n'importe qui).
create or replace function public.redeem_access_code(p_user uuid, p_hash text, p_code text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_fails int;
  v_school uuid;
  c  public.access_codes%rowtype;
  sc public.school_codes%rowtype;
  v_attempts int;
begin
  select status, redeem_fails, school_id into v_status, v_fails, v_school
    from public.profiles where id = p_user for update;
  if not found then return jsonb_build_object('result', 'no_profile'); end if;
  if v_status = 'active'  then return jsonb_build_object('result', 'ok'); end if;
  if v_status = 'revoked' then return jsonb_build_object('result', 'revoked'); end if;
  if v_fails >= 10 then return jsonb_build_object('result', 'too_many'); end if;

  -- 1) Code d'un lot d'auto-école
  if p_code is not null then
    select * into sc from public.school_codes where code = p_code for update;
    if found then
      if sc.used_by is not null then return jsonb_build_object('result', 'used'); end if;
      if sc.expires_at < now()  then return jsonb_build_object('result', 'expired'); end if;
      if (v_school is not null and v_school <> sc.school_id)
         or (sc.reserved_for is not null and sc.reserved_for <> p_user) then
        update public.profiles set redeem_fails = redeem_fails + 1 where id = p_user;
        if v_school is not null and v_school <> sc.school_id then
          return jsonb_build_object('result', 'other_school');
        end if;
        return jsonb_build_object('result', 'reserved');
      end if;
      update public.school_codes set used_by = p_user, used_at = now() where code = p_code;
      update public.profiles
         set status = 'active', activated_at = now(), school_id = sc.school_id, redeem_fails = 0
       where id = p_user;
      return jsonb_build_object('result', 'ok');
    end if;
  end if;

  -- 2) Code personnel généré par l'administrateur (valable pour n'importe quel élève)
  select * into c from public.access_codes where user_id = p_user for update;
  if not found then
    update public.profiles set redeem_fails = redeem_fails + 1 where id = p_user;
    return jsonb_build_object('result', 'invalid');
  end if;
  if c.used then return jsonb_build_object('result', 'used'); end if;
  if c.expires_at < now() then return jsonb_build_object('result', 'expired'); end if;
  if c.attempts >= 5 then return jsonb_build_object('result', 'too_many'); end if;

  if c.hash <> p_hash then
    v_attempts := c.attempts + 1;
    update public.access_codes set attempts = v_attempts where user_id = p_user;
    update public.profiles set redeem_fails = redeem_fails + 1 where id = p_user;
    return jsonb_build_object('result', 'wrong', 'remaining', 5 - v_attempts);
  end if;

  update public.access_codes set used = true, used_at = now() where user_id = p_user;
  update public.profiles set status = 'active', activated_at = now(), redeem_fails = 0 where id = p_user;
  return jsonb_build_object('result', 'ok');
end;
$$;

revoke execute on function public.redeem_access_code(uuid, text, text) from public, anon, authenticated;
grant execute on function public.redeem_access_code(uuid, text, text) to service_role;

notify pgrst, 'reload schema';

-- =====================================================================
-- Mise à jour 4 : suivi (en ligne / dernière connexion), WhatsApp, notifications push, relance
-- À exécuter dans Supabase > SQL Editor (après 003). Peut être relancé sans danger.
-- =====================================================================

alter table public.profiles add column if not exists phone text not null default '';
alter table public.profiles add column if not exists last_seen_at timestamptz;
alter table public.profiles add column if not exists reminded_at timestamptz;
alter table public.profiles add column if not exists reminders_enabled boolean not null default true;

-- Abonnements aux notifications push (administrateur uniquement)
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id  uuid not null references auth.users (id) on delete cascade,
  sub      jsonb not null
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "push_admin" on public.push_subscriptions;
create policy "push_admin" on public.push_subscriptions for all to authenticated
  using (public.is_admin() and user_id = auth.uid())
  with check (public.is_admin() and user_id = auth.uid());
revoke all on public.push_subscriptions from anon;

-- Présence : appelée chaque minute par l'application ouverte
create or replace function public.touch_me()
returns void language sql security definer set search_path = public as $$
  update public.profiles set last_seen_at = now() where id = auth.uid();
$$;

-- Numéro WhatsApp : chiffres et « + » uniquement, 20 caractères maximum
create or replace function public.set_my_phone(p_phone text)
returns void language sql security definer set search_path = public as $$
  update public.profiles
     set phone = left(regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g'), 20)
   where id = auth.uid();
$$;

-- Rappels de révision : l'élève peut les désactiver
create or replace function public.set_my_reminders(p_enabled boolean)
returns void language sql security definer set search_path = public as $$
  update public.profiles set reminders_enabled = coalesce(p_enabled, true) where id = auth.uid();
$$;

revoke execute on function public.touch_me() from public, anon;
revoke execute on function public.set_my_phone(text) from public, anon;
revoke execute on function public.set_my_reminders(boolean) from public, anon;
grant execute on function public.touch_me() to authenticated;
grant execute on function public.set_my_phone(text) to authenticated;
grant execute on function public.set_my_reminders(boolean) to authenticated;

-- À l'inscription : le numéro saisi (facultatif) est recopié, nettoyé, dans le profil
create or replace function public.copy_signup_phone()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.phone := left(regexp_replace(coalesce(
    (select raw_user_meta_data ->> 'phone' from auth.users where id = new.id), ''), '[^0-9+]', '', 'g'), 20);
  return new;
end;
$$;
drop trigger if exists profiles_phone on public.profiles;
create trigger profiles_phone before insert on public.profiles
  for each row execute function public.copy_signup_phone();

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------
-- Relance quotidienne à 18 h (heure du Bénin = 17 h UTC).
-- 1) Database > Extensions : activez pg_cron et pg_net.
-- 2) Remplacez REFERENCE (référence du projet) et SECRET (valeur de WEBHOOK_SECRET), puis exécutez :
--
-- select cron.schedule('relance-inactifs', '0 17 * * *', $$
--   select net.http_post(
--     url := 'https://REFERENCE.supabase.co/functions/v1/remind-inactive',
--     headers := '{"x-webhook-secret":"SECRET"}'::jsonb
--   )
-- $$);
-- ---------------------------------------------------------------------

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
