create or replace function public.set_fixture_status(
  p_fixture_id uuid,
  p_status public.fixture_status
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_f public.fixtures;
  v_t public.tournaments;
  v_r public.results;
begin
  select * into v_f from public.fixtures where id = p_fixture_id for update;
  if not found or not public.can_review_fixture(p_fixture_id) then
    raise exception 'not_found';
  end if;
  if v_f.voided_at is not null then raise exception 'fixture_voided'; end if;
  select * into v_t from public.tournaments where id = v_f.tournament_id;

  if not (
       (v_f.status = 'scheduled' and p_status in ('in_progress', 'postponed', 'cancelled'))
    or (v_f.status = 'in_progress' and p_status in ('scheduled', 'postponed', 'cancelled'))
    or (v_f.status = 'postponed' and p_status in ('scheduled', 'cancelled'))
    or (v_f.status = 'cancelled' and p_status = 'scheduled')
  ) then
    raise exception 'invalid_transition';
  end if;

  if p_status = 'in_progress' and v_t.status <> 'in_progress' then
    raise exception 'tournament_not_started';
  end if;

  if p_status = 'cancelled' then
    select * into v_r from public.results where fixture_id = p_fixture_id for update;
    if found then
      if v_r.verification_status = 'approved' then raise exception 'fixture_has_result'; end if;
      update public.results
         set verification_status = 'rejected', reviewed_by = auth.uid(),
             reviewed_at = now(), rejection_reason = 'Fixture cancelled'
       where fixture_id = p_fixture_id;
    end if;
  end if;

  update public.fixtures set status = p_status where id = p_fixture_id;
  perform public._audit(
    'fixture.status_changed', 'fixture', p_fixture_id,
    jsonb_build_object('status', p_status)
  );
end;
$$;

revoke all on function public.set_fixture_status(uuid, public.fixture_status) from public, anon;
grant execute on function public.set_fixture_status(uuid, public.fixture_status) to authenticated;
notify pgrst, 'reload schema';
