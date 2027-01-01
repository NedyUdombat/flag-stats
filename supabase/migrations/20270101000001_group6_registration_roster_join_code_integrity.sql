-- Group 6: registration, roster and private join-code lifecycle integrity.
-- Keep all participation decisions at the database boundary.

-- Private tournaments always have one active code; public tournaments never do.
create or replace function public.sync_tournament_join_code_visibility()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.visibility = 'public' or new.deleted_at is not null then
    delete from public.tournament_join_codes where tournament_id = new.id;
  elsif new.deleted_at is null then
    insert into public.tournament_join_codes (tournament_id, code, created_by)
    values (new.id, upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), new.created_by)
    on conflict (tournament_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_tournament_join_code_visibility on public.tournaments;
create trigger sync_tournament_join_code_visibility
  after insert or update of visibility, deleted_at on public.tournaments
  for each row execute function public.sync_tournament_join_code_visibility();

-- Backfill only missing private codes and remove any legacy public codes.
delete from public.tournament_join_codes c
using public.tournaments t
where t.id = c.tournament_id and (t.visibility = 'public' or t.deleted_at is not null);
insert into public.tournament_join_codes (tournament_id, code, created_by)
select t.id, upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), t.created_by
from public.tournaments t
where t.visibility = 'private' and t.deleted_at is null
  and not exists (select 1 from public.tournament_join_codes c where c.tournament_id = t.id)
on conflict (tournament_id) do nothing;

create or replace function public.rotate_tournament_join_code(p_tournament_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare v_code text;
begin
  if not public.can_manage_tournament(p_tournament_id) then raise exception 'forbidden'; end if;
  if not exists (
    select 1 from public.tournaments
    where id = p_tournament_id and deleted_at is null and visibility = 'private'
  ) then raise exception 'join_code_private_only'; end if;
  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.tournament_join_codes (tournament_id, code, created_by)
  values (p_tournament_id, v_code, auth.uid())
  on conflict (tournament_id) do update
    set code = excluded.code, created_by = excluded.created_by, created_at = now();
  perform public._audit('tournament.join_code_rotated', 'tournament', p_tournament_id, '{}'::jsonb);
  return v_code;
end;
$$;

create or replace function public.disable_tournament_join_code(p_tournament_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.can_manage_tournament(p_tournament_id) then raise exception 'forbidden'; end if;
  if exists (select 1 from public.tournaments
             where id = p_tournament_id and visibility = 'private' and deleted_at is null) then
    raise exception 'private_join_code_required';
  end if;
  delete from public.tournament_join_codes where tournament_id = p_tournament_id;
  perform public._audit('tournament.join_code_disabled', 'tournament', p_tournament_id, '{}'::jsonb);
end;
$$;

create or replace function public.lookup_tournament_by_code(p_code text)
returns table(tournament_id uuid, name text, season text, format text, league_name text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'forbidden'; end if;
  if nullif(btrim(p_code), '') is null or char_length(btrim(p_code)) > 32 then
    raise exception 'invalid_code';
  end if;
  return query
    select t.id, t.name, t.season, t.format, l.name
    from public.tournament_join_codes c
    join public.tournaments t on t.id = c.tournament_id
    join public.leagues l on l.id = t.league_id
    where c.code = upper(btrim(p_code))
      and t.visibility = 'private' and t.deleted_at is null
      and t.status = 'registration_open' and l.claimed_at is not null and l.deleted_at is null;
end;
$$;

create or replace function public.request_registration_with_code(p_team_id uuid, p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_tid uuid;
begin
  if auth.uid() is null then raise exception 'forbidden'; end if;
  if not public.can_manage_team(p_team_id) then raise exception 'forbidden'; end if;
  select t.id into v_tid
  from public.tournament_join_codes c
  join public.tournaments t on t.id = c.tournament_id
  where c.code = upper(btrim(coalesce(p_code, '')))
    and t.visibility = 'private' and t.deleted_at is null
    and t.status = 'registration_open';
  if v_tid is null then raise exception 'invalid_code'; end if;
  return public.request_tournament_registration(v_tid, p_team_id);
end;
$$;

-- Organiser invitation: invitation is not an approved registration and does not
-- consume capacity until the invited team accepts it.
create or replace function public.invite_team_to_tournament(
  p_tournament_id uuid,
  p_team_id uuid
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_t public.tournaments; v_r public.tournament_registrations; v_id uuid;
begin
  if not public.can_manage_tournament(p_tournament_id) then raise exception 'forbidden'; end if;
  select * into v_t from public.tournaments where id = p_tournament_id for update;
  if not found or v_t.deleted_at is not null or v_t.status <> 'registration_open' then
    raise exception 'registration_closed';
  end if;
  if not exists (select 1 from public.teams where id = p_team_id and deleted_at is null and claimed_at is not null) then
    raise exception 'not_found';
  end if;
  if not exists (select 1 from public.leagues where id = v_t.league_id and claimed_at is not null and deleted_at is null) then
    raise exception 'registration_closed';
  end if;
  select * into v_r from public.tournament_registrations
  where tournament_id = p_tournament_id and team_id = p_team_id for update;
  if found then
    if v_r.status in ('approved', 'pending', 'invited') then raise exception 'already_registered'; end if;
    update public.tournament_registrations
      set status = 'invited', requested_by = auth.uid(), reviewed_by = null,
          reviewed_at = null, rejection_reason = null
      where id = v_r.id returning id into v_id;
  else
    insert into public.tournament_registrations (tournament_id, team_id, status, requested_by)
    values (p_tournament_id, p_team_id, 'invited', auth.uid()) returning id into v_id;
  end if;
  perform public._audit('tournament.team_invited', 'tournament', p_tournament_id,
    jsonb_build_object('team_id', p_team_id));
  return v_id;
end;
$$;

create or replace function public.accept_tournament_invitation(p_registration_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_r public.tournament_registrations; v_t public.tournaments;
begin
  select * into v_r from public.tournament_registrations
  where id = p_registration_id for update;
  if not found or not public.can_manage_team(v_r.team_id) then raise exception 'not_found'; end if;
  select * into v_t from public.tournaments where id = v_r.tournament_id for update;
  if not found or v_t.deleted_at is not null or v_t.status <> 'registration_open' then
    raise exception 'registration_closed';
  end if;
  if v_r.status <> 'invited' then raise exception 'invalid_invitation_state'; end if;
  if not exists (select 1 from public.teams where id = v_r.team_id and deleted_at is null and claimed_at is not null)
     or not exists (select 1 from public.leagues where id = v_t.league_id and claimed_at is not null and deleted_at is null) then
    raise exception 'registration_closed';
  end if;
  if v_t.max_teams is not null and (
    select count(*) from public.tournament_registrations
    where tournament_id = v_t.id and status = 'approved'
  ) >= v_t.max_teams then raise exception 'tournament_full'; end if;
  update public.tournament_registrations
  set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), rejection_reason = null
  where id = p_registration_id;
  perform public._audit('tournament.invitation_accepted', 'tournament', v_t.id,
    jsonb_build_object('team_id', v_r.team_id));
end;
$$;

-- If a team loses its participation state, its active roster entries must not
-- remain eligible for stage assignment or public roster display.
create or replace function public.withdraw_roster_when_registration_inactive()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status in ('rejected', 'withdrawn') and old.status is distinct from new.status then
    update public.tournament_roster_entries
    set status = 'withdrawn'
    where registration_id = new.id and status in ('pending', 'accepted');
  end if;
  return new;
end;
$$;

drop trigger if exists withdraw_roster_when_registration_inactive on public.tournament_registrations;
create trigger withdraw_roster_when_registration_inactive
  after update of status on public.tournament_registrations
  for each row execute function public.withdraw_roster_when_registration_inactive();

revoke all on function public.sync_tournament_join_code_visibility() from public, anon, authenticated;
revoke all on function public.invite_team_to_tournament(uuid, uuid) from public, anon;
revoke all on function public.accept_tournament_invitation(uuid) from public, anon;
grant execute on function public.invite_team_to_tournament(uuid, uuid) to authenticated;
grant execute on function public.accept_tournament_invitation(uuid) to authenticated;
