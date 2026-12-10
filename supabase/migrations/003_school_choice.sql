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
