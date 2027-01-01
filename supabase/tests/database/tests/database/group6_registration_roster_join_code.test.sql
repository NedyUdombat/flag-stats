begin;
select plan(10);

insert into public.leagues (id, name, slug, claimed_at)
values ('00000000-0000-0000-0000-0000000006a1', 'Group 6 League', 'group-6-league', now());

insert into public.tournaments (
  id, league_id, name, slug, season, start_date, end_date,
  format, gender_category, status, visibility
) values (
  '00000000-0000-0000-0000-0000000006b1',
  '00000000-0000-0000-0000-0000000006a1',
  'Group 6 Private', 'group-6-private', '2027', current_date, current_date,
  (select key from public.ref_formats limit 1),
  (select key from public.ref_gender_categories limit 1),
  'registration_open', 'private'
);

select is((select count(*)::int from public.tournament_join_codes
  where tournament_id = '00000000-0000-0000-0000-0000000006b1'), 1,
  'private tournament insert automatically creates one join code');
select ok((select code ~ '^[A-Z0-9]{10}$' from public.tournament_join_codes
  where tournament_id = '00000000-0000-0000-0000-0000000006b1'),
  'generated join code uses the expected ten-character format');

update public.tournaments set visibility = 'public'
where id = '00000000-0000-0000-0000-0000000006b1';
select is((select count(*)::int from public.tournament_join_codes
  where tournament_id = '00000000-0000-0000-0000-0000000006b1'), 0,
  'making a tournament public removes its active join code');

update public.tournaments set visibility = 'private'
where id = '00000000-0000-0000-0000-0000000006b1';
select is((select count(*)::int from public.tournament_join_codes
  where tournament_id = '00000000-0000-0000-0000-0000000006b1'), 1,
  'making a tournament private creates a new active join code');

update public.tournaments set deleted_at = now()
where id = '00000000-0000-0000-0000-0000000006b1';
select is((select count(*)::int from public.tournament_join_codes
  where tournament_id = '00000000-0000-0000-0000-0000000006b1'), 0,
  'soft-deleting a private tournament invalidates its join code');

update public.tournaments set deleted_at = null
where id = '00000000-0000-0000-0000-0000000006b1';
select is((select count(*)::int from public.tournament_join_codes
  where tournament_id = '00000000-0000-0000-0000-0000000006b1'), 1,
  'restoring a private tournament provisions a fresh join code');

select ok(to_regprocedure('public.invite_team_to_tournament(uuid,uuid)') is not null,
  'direct team invitations use a database-authorised RPC');
select ok(to_regprocedure('public.accept_tournament_invitation(uuid)') is not null,
  'invitation acceptance uses a database-authorised RPC');
select ok(to_regprocedure('public.request_registration_with_code(uuid,text)') is not null,
  'private join-code registration RPC remains available');
select ok(exists (
  select 1 from pg_trigger
  where tgrelid = 'public.tournament_registrations'::regclass
    and tgname = 'withdraw_roster_when_registration_inactive'
    and not tgisinternal
), 'inactive team registrations automatically withdraw active roster entries');

select * from finish();
rollback;
