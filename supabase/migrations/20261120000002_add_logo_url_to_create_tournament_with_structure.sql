CREATE OR REPLACE FUNCTION public.create_tournament_with_structure(
  p_league_id uuid,
  p_name text,
  p_slug text,
  p_season text,
  p_start_date date,
  p_end_date date,
  p_format text,
  p_gender_category text,
  p_age_group text,
  p_template text,
  p_description text DEFAULT NULL,
  p_max_teams integer DEFAULT NULL,
  p_roster_limit integer DEFAULT NULL,
  p_legs integer DEFAULT 1,
  p_tiebreakers text[] DEFAULT NULL,
  p_groups integer DEFAULT NULL,
  p_advance_per_group integer DEFAULT NULL,
  p_visibility text DEFAULT 'private',
  p_logo_url text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid;
BEGIN
  IF p_visibility IS NULL OR p_visibility NOT IN ('public', 'private') THEN
    RAISE EXCEPTION 'invalid_visibility';
  END IF;

  v_id := public.create_tournament(
    p_age_group => p_age_group,
    p_description => p_description,
    p_end_date => p_end_date,
    p_format => p_format,
    p_gender_category => p_gender_category,
    p_league_id => p_league_id,
    p_max_teams => p_max_teams,
    p_name => p_name,
    p_roster_limit => p_roster_limit,
    p_season => p_season,
    p_slug => p_slug,
    p_start_date => p_start_date,
    p_logo_url => p_logo_url
  );

  PERFORM public.set_tournament_structure(
    v_id,
    p_template,
    p_legs,
    p_tiebreakers,
    p_groups,
    p_advance_per_group
  );

  IF p_visibility <> 'private' THEN
    PERFORM public.set_tournament_visibility(v_id, p_visibility);
  END IF;

  RETURN v_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_tournament_with_structure(
  uuid, text, text, text, date, date, text, text, text, text,
  text, integer, integer, integer, text[], integer, integer, text, text
) FROM public, anon;

GRANT EXECUTE ON FUNCTION public.create_tournament_with_structure(
  uuid, text, text, text, date, date, text, text, text, text,
  text, integer, integer, integer, text[], integer, integer, text, text
) TO authenticated;