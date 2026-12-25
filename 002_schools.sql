-- =====================================================================
-- Mise à jour 2 : auto-écoles (lots de codes, suivi des élèves)
-- À exécuter UNE fois dans Supabase > SQL Editor (après schema.sql). Peut être relancé sans danger.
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
