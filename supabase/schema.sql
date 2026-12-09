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

-- ---------- Activation d'un code, de façon atomique (appelée uniquement par l'Edge Function) ----------

create or replace function public.redeem_access_code(p_user uuid, p_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  c public.access_codes%rowtype;
  v_attempts int;
begin
  select status into v_status from public.profiles where id = p_user for update;
  if not found then return jsonb_build_object('result', 'no_profile'); end if;
  if v_status = 'active'  then return jsonb_build_object('result', 'ok'); end if;
  if v_status = 'revoked' then return jsonb_build_object('result', 'revoked'); end if;

  select * into c from public.access_codes where user_id = p_user for update;
  if not found then return jsonb_build_object('result', 'no_code'); end if;
  if c.used then return jsonb_build_object('result', 'used'); end if;
  if c.expires_at < now() then return jsonb_build_object('result', 'expired'); end if;
  if c.attempts >= 5 then return jsonb_build_object('result', 'too_many'); end if;

  if c.hash <> p_hash then
    v_attempts := c.attempts + 1;
    update public.access_codes set attempts = v_attempts where user_id = p_user;
    return jsonb_build_object('result', 'wrong', 'remaining', 5 - v_attempts);
  end if;

  update public.access_codes set used = true, used_at = now() where user_id = p_user;
  update public.profiles set status = 'active', activated_at = now() where id = p_user;
  return jsonb_build_object('result', 'ok');
end;
$$;

revoke execute on function public.redeem_access_code(uuid, text) from public, anon, authenticated;
grant execute on function public.redeem_access_code(uuid, text) to service_role;
