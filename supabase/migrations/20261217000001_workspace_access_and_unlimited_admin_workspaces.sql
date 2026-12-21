-- Workspace access foundation.
-- Organisation administrators inherit league/tournament/fixture access for leagues
-- directly associated with their organisation. No generic workspace table is added.

create or replace function public.can_manage_league(_league_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_admin()
      or public.has_role(_role => 'league_admin', _league_id => _league_id)
      or exists (
        select 1
          from public.leagues l
          join public.user_roles ur
            on ur.organization_id = l.organization_id
         where l.id = _league_id
           and ur.user_id = (select auth.uid())
           and ur.role = 'federation_admin'
      );
$$;

revoke all on function public.can_manage_league(uuid) from public, anon;
grant execute on function public.can_manage_league(uuid) to authenticated;

-- Remove the historical ten-team limit while retaining the original validation,
-- transactional role grant and audit behaviour.
create or replace function public.create_team(
  p_name text,
  p_slug text,
  p_country text default null,
  p_home_city text default null,
  p_logo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then raise exception 'Not signed in'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Enter a name.'; end if;
  perform public.assert_valid_slug(p_slug);

  insert into public.teams (name, slug, country, home_city, logo_url)
  values (
    trim(p_name), p_slug, nullif(trim(p_country), ''),
    nullif(trim(p_home_city), ''), nullif(p_logo_url, '')
  )
  returning id into v_id;

  insert into public.user_roles (user_id, role, team_id)
  values (v_uid, 'team_admin', v_id);

  insert into public.admin_audit_log (action, actor_id, entity_type, entity_id)
  values ('team.created', v_uid, 'team', v_id);
  return v_id;
end;
$$;

-- Remove the ten-organisation limit.
create or replace function public.create_organization(
  p_name text,
  p_slug text,
  p_country text default null,
  p_description text default null,
  p_logo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then raise exception 'Not signed in'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Enter a name.'; end if;
  perform public.assert_valid_slug(p_slug);

  insert into public.organizations (name, slug, country, description, logo_url)
  values (
    trim(p_name), p_slug, nullif(trim(p_country), ''),
    nullif(trim(p_description), ''), nullif(p_logo_url, '')
  )
  returning id into v_id;

  insert into public.user_roles (user_id, role, organization_id)
  values (v_uid, 'federation_admin', v_id);

  insert into public.admin_audit_log (action, actor_id, entity_type, entity_id)
  values ('organization.created', v_uid, 'organization', v_id);
  return v_id;
end;
$$;

-- Current five-argument logo-aware create_league RPC.
create or replace function public.create_league(
  p_name text,
  p_slug text,
  p_country text default null,
  p_region text default null,
  p_logo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then raise exception 'Not signed in'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Enter a name.'; end if;
  perform public.assert_valid_slug(p_slug);

  insert into public.leagues (
    name, slug, country, region, logo_url, organization_id
  )
  values (
    trim(p_name), p_slug, nullif(trim(p_country), ''),
    nullif(trim(p_region), ''), nullif(trim(p_logo_url), ''), null
  )
  returning id into v_id;

  insert into public.user_roles (user_id, role, league_id)
  values (v_uid, 'league_admin', v_id);

  insert into public.admin_audit_log (action, actor_id, entity_type, entity_id)
  values ('league.created', v_uid, 'league', v_id);
  return v_id;
end;
$$;

-- The historical four-argument overload is redundant now that the five-argument
-- function has a default logo argument. Remove it to avoid PostgREST ambiguity.
drop function if exists public.create_league(text,text,text,text);

revoke all on function public.create_team(text,text,text,text,text) from public, anon;
revoke all on function public.create_organization(text,text,text,text,text) from public, anon;
revoke all on function public.create_league(text,text,text,text,text) from public, anon;
grant execute on function public.create_team(text,text,text,text,text) to authenticated;
grant execute on function public.create_organization(text,text,text,text,text) to authenticated;
grant execute on function public.create_league(text,text,text,text,text) to authenticated;

notify pgrst, 'reload schema';


create or replace function public.can_manage_organization(_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_admin()
      or public.has_role(_role => 'federation_admin', _organization_id => _organization_id);
$$;
revoke all on function public.can_manage_organization(uuid) from public, anon;
grant execute on function public.can_manage_organization(uuid) to authenticated;

-- Workspace-scoped activity read model. It deliberately exposes only a small,
-- safe subset of the append-only audit log and checks scope inside the function.
create or replace function public.workspace_recent_activity(
  p_workspace_type text,
  p_workspace_id uuid,
  p_limit integer default 8
)
returns table (
  id uuid,
  action text,
  actor_name text,
  created_at timestamptz,
  entity_type text,
  entity_id uuid
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Not signed in' using errcode = '28000'; end if;

  if p_workspace_type = 'team' and not public.can_manage_team(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'league' and not public.can_manage_league(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'organization' and not public.can_manage_organization(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'athlete' and not exists (
    select 1 from public.athletes a
     where a.id = p_workspace_id and a.profile_user_id = v_uid and a.deleted_at is null
  ) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type not in ('team', 'league', 'organization', 'athlete') then
    raise exception 'invalid_workspace_type';
  end if;

  return query
  select l.id, l.action, p.full_name, l.created_at, l.entity_type, l.entity_id
    from public.admin_audit_log l
    left join public.profiles p on p.id = l.actor_id
   where case p_workspace_type
     when 'team' then
       (l.entity_type = 'team' and l.entity_id = p_workspace_id)
       or (l.entity_type = 'fixture' and exists (
         select 1 from public.fixtures f where f.id = l.entity_id
           and (f.home_team_id = p_workspace_id or f.away_team_id = p_workspace_id)
       ))
       or (l.entity_type = 'tournament' and exists (
         select 1 from public.tournament_registrations r
          where r.tournament_id = l.entity_id and r.team_id = p_workspace_id
       ))
     when 'league' then
       (l.entity_type = 'league' and l.entity_id = p_workspace_id)
       or (l.entity_type = 'tournament' and exists (
         select 1 from public.tournaments t where t.id = l.entity_id and t.league_id = p_workspace_id
       ))
       or (l.entity_type = 'fixture' and exists (
         select 1 from public.fixtures f join public.tournaments t on t.id = f.tournament_id
          where f.id = l.entity_id and t.league_id = p_workspace_id
       ))
     when 'organization' then
       (l.entity_type = 'organization' and l.entity_id = p_workspace_id)
       or (l.entity_type = 'league' and exists (
         select 1 from public.leagues x where x.id = l.entity_id and x.organization_id = p_workspace_id
       ))
       or (l.entity_type = 'tournament' and exists (
         select 1 from public.tournaments t join public.leagues x on x.id = t.league_id
          where t.id = l.entity_id and x.organization_id = p_workspace_id
       ))
       or (l.entity_type = 'fixture' and exists (
         select 1 from public.fixtures f join public.tournaments t on t.id = f.tournament_id
         join public.leagues x on x.id = t.league_id
          where f.id = l.entity_id and x.organization_id = p_workspace_id
       ))
     when 'athlete' then
       (l.entity_type = 'athlete' and l.entity_id = p_workspace_id)
       or (l.entity_type = 'athlete_game_stats' and exists (
         select 1 from public.athlete_game_stats s where s.id = l.entity_id and s.athlete_id = p_workspace_id
       ))
       or (l.entity_type = 'fixture' and exists (
         select 1 from public.athlete_game_stats s where s.fixture_id = l.entity_id and s.athlete_id = p_workspace_id
       ))
     else false
   end
   order by l.created_at desc
   limit least(greatest(coalesce(p_limit, 8), 1), 20);
end;
$$;

revoke all on function public.workspace_recent_activity(text, uuid, integer) from public, anon;
grant execute on function public.workspace_recent_activity(text, uuid, integer) to authenticated;

create index if not exists fixtures_home_team_scheduled_idx on public.fixtures (home_team_id, scheduled_at desc);
create index if not exists fixtures_away_team_scheduled_idx on public.fixtures (away_team_id, scheduled_at desc);
create index if not exists tournaments_league_start_date_idx on public.tournaments (league_id, start_date desc) where deleted_at is null;
create index if not exists tournament_roster_entries_athlete_tournament_idx on public.tournament_roster_entries (athlete_id, tournament_id) where status = 'accepted';

notify pgrst, 'reload schema';

-- Bounded, single-query fixture/result read model for all four workspace types.
create or replace function public.workspace_dashboard_fixtures(
  p_workspace_type text,
  p_workspace_id uuid,
  p_mode text default 'all',
  p_limit integer default 200
)
returns table (
  id uuid,
  tournament_id uuid,
  tournament_name text,
  league_name text,
  scheduled_at timestamptz,
  venue text,
  pitch text,
  fixture_status text,
  home_team_name text,
  away_team_name text,
  home_score integer,
  away_score integer,
  result_status text,
  has_open_dispute boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Not signed in' using errcode = '28000'; end if;
  if p_workspace_type = 'team' and not public.can_manage_team(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'league' and not public.can_manage_league(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'organization' and not public.can_manage_organization(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'athlete' and not exists (
    select 1 from public.athletes a
     where a.id = p_workspace_id and a.profile_user_id = v_uid and a.deleted_at is null
  ) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type not in ('team', 'league', 'organization', 'athlete') then
    raise exception 'invalid_workspace_type';
  end if;

  return query
  select f.id, f.tournament_id, t.name, l.name, f.scheduled_at, f.venue, f.pitch,
         f.status::text, h.name, a.name, r.home_score, r.away_score,
         r.verification_status::text,
         exists (select 1 from public.fixture_disputes d where d.fixture_id = f.id and d.status = 'open')
    from public.fixtures f
    join public.tournaments t on t.id = f.tournament_id and t.deleted_at is null
    join public.leagues l on l.id = t.league_id
    join public.teams h on h.id = f.home_team_id
    join public.teams a on a.id = f.away_team_id
    left join public.results r on r.fixture_id = f.id
   where f.voided_at is null
     and case coalesce(p_mode, 'all')
       when 'upcoming' then f.scheduled_at >= now() and r.id is null and f.status in ('scheduled', 'in_progress')
       when 'results' then r.verification_status = 'approved'
       when 'pending' then (r.verification_status = 'pending' or exists (select 1 from public.fixture_disputes d where d.fixture_id = f.id and d.status = 'open'))
       when 'all' then true
       else false
     end
     and case p_workspace_type
       when 'team' then f.home_team_id = p_workspace_id or f.away_team_id = p_workspace_id
       when 'league' then t.league_id = p_workspace_id
       when 'organization' then l.organization_id = p_workspace_id
       when 'athlete' then exists (
         select 1 from public.tournament_roster_entries re
          where re.tournament_id = f.tournament_id
            and re.team_id in (f.home_team_id, f.away_team_id)
            and re.athlete_id = p_workspace_id
            and re.status = 'accepted'
       )
       else false
     end
   order by
     case when p_mode = 'upcoming' then f.scheduled_at end asc nulls last,
     case when p_mode in ('results', 'pending', 'all') then f.scheduled_at end desc nulls last,
     f.id
   limit least(greatest(coalesce(p_limit, 200), 1), 200);
end;
$$;

revoke all on function public.workspace_dashboard_fixtures(text, uuid, text, integer) from public, anon;
grant execute on function public.workspace_dashboard_fixtures(text, uuid, text, integer) to authenticated;

notify pgrst, 'reload schema';

-- Aggregate metrics without loading full fixture/registration collections.
create or replace function public.workspace_dashboard_counts(
  p_workspace_type text,
  p_workspace_id uuid
)
returns table (
  active_athletes integer,
  tournament_entries integer,
  leagues_count integer,
  active_tournaments integer,
  registered_teams integer,
  upcoming_fixtures integer,
  approved_results integer,
  pending_results integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Not signed in' using errcode = '28000'; end if;
  if p_workspace_type = 'team' and not public.can_manage_team(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'league' and not public.can_manage_league(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'organization' and not public.can_manage_organization(p_workspace_id) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type = 'athlete' and not exists (
    select 1 from public.athletes a
     where a.id = p_workspace_id and a.profile_user_id = v_uid and a.deleted_at is null
  ) then
    raise exception 'not_found' using errcode = '42501';
  elsif p_workspace_type not in ('team', 'league', 'organization', 'athlete') then
    raise exception 'invalid_workspace_type';
  end if;

  return query
  with scoped_tournaments as (
    select t.id, t.league_id, t.status
      from public.tournaments t
     where t.deleted_at is null
       and (
         (p_workspace_type = 'league' and t.league_id = p_workspace_id)
         or (p_workspace_type = 'organization' and exists (
           select 1 from public.leagues l where l.id = t.league_id and l.organization_id = p_workspace_id
         ))
         or (p_workspace_type = 'team' and exists (
           select 1 from public.tournament_registrations r
            where r.tournament_id = t.id and r.team_id = p_workspace_id and r.status in ('pending', 'approved')
         ))
         or (p_workspace_type = 'athlete' and exists (
           select 1 from public.tournament_roster_entries re
            where re.tournament_id = t.id and re.athlete_id = p_workspace_id and re.status = 'accepted'
         ))
       )
  ), scoped_fixtures as (
    select f.id, f.scheduled_at, f.status
      from public.fixtures f
      join scoped_tournaments t on t.id = f.tournament_id
     where f.voided_at is null
       and (p_workspace_type <> 'team' or f.home_team_id = p_workspace_id or f.away_team_id = p_workspace_id)
       and (p_workspace_type <> 'athlete' or exists (
         select 1 from public.tournament_roster_entries re
          where re.tournament_id = f.tournament_id
            and re.team_id in (f.home_team_id, f.away_team_id)
            and re.athlete_id = p_workspace_id
            and re.status = 'accepted'
       ))
  )
  select
    case when p_workspace_type = 'team' then (
      select count(*)::integer from public.team_members m where m.team_id = p_workspace_id and m.status = 'active'
    ) else 0 end,
    case when p_workspace_type = 'team' then (
      select count(*)::integer
        from public.tournament_registrations r
        join public.tournaments t on t.id = r.tournament_id
       where r.team_id = p_workspace_id
         and r.status in ('pending', 'approved')
         and t.deleted_at is null
         and t.status in ('registration_open', 'in_progress')
    ) else 0 end,
    case
      when p_workspace_type = 'organization' then (
        select count(*)::integer from public.leagues l where l.organization_id = p_workspace_id and l.deleted_at is null
      )
      when p_workspace_type = 'league' then 1
      else (select count(distinct t.league_id)::integer from scoped_tournaments t)
    end,
    (select count(*)::integer from scoped_tournaments t where t.status in ('registration_open', 'in_progress')),
    (select count(distinct r.team_id)::integer from public.tournament_registrations r where r.tournament_id in (select t.id from scoped_tournaments t where t.status in ('registration_open', 'in_progress')) and r.status = 'approved'),
    (select count(*)::integer from scoped_fixtures f left join public.results r on r.fixture_id = f.id where f.scheduled_at >= now() and r.id is null and f.status in ('scheduled', 'in_progress')),
    (select count(*)::integer from scoped_fixtures f join public.results r on r.fixture_id = f.id where r.verification_status = 'approved'),
    (select count(distinct f.id)::integer from scoped_fixtures f left join public.results r on r.fixture_id = f.id where r.verification_status = 'pending' or exists (select 1 from public.fixture_disputes d where d.fixture_id = f.id and d.status = 'open'));
end;
$$;

revoke all on function public.workspace_dashboard_counts(text, uuid) from public, anon;
grant execute on function public.workspace_dashboard_counts(text, uuid) to authenticated;

notify pgrst, 'reload schema';
