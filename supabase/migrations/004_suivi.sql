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
