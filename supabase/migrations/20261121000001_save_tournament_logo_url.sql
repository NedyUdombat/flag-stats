
BEGIN;

-- 1. Ensure tournament end_date is nullable.
ALTER TABLE public.tournaments
ALTER COLUMN end_date DROP NOT NULL;


-- 2. Drop the old function signature.
DROP FUNCTION IF EXISTS public.create_tournament_with_structure(
    uuid,
    text,
    text,
    text,
    date,
    date,
    text,
    text,
    text,
    text,
    text,
    integer,
    integer,
    integer,
    text[],
    integer,
    integer,
    text
);


-- 3. Drop the current signature to prevent conflicting overloads.
DROP FUNCTION IF EXISTS public.create_tournament_with_structure(
    uuid,
    text,
    text,
    text,
    date,
    text,
    text,
    text,
    text,
    date,
    text,
    integer,
    integer,
    integer,
    text[],
    integer,
    integer,
    text,
    text
);


-- 4. Recreate function with optional end_date and logo_url.
CREATE OR REPLACE FUNCTION public.create_tournament_with_structure(
    p_league_id uuid,
    p_name text,
    p_slug text,
    p_season text,
    p_start_date date,
    p_format text,
    p_gender_category text,
    p_age_group text,
    p_template text,

    p_end_date date DEFAULT NULL,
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
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    v_id uuid;
BEGIN
    -- Validate visibility.
    IF p_visibility IS NULL
       OR p_visibility NOT IN ('private', 'public') THEN
        RAISE EXCEPTION 'invalid_visibility';
    END IF;

    -- Create tournament.
    v_id := public.create_tournament(
        p_league_id       => p_league_id,
        p_name            => p_name,
        p_slug            => p_slug,
        p_season          => p_season,
        p_start_date      => p_start_date,
        p_end_date        => p_end_date,
        p_format          => p_format,
        p_gender_category => p_gender_category,
        p_age_group       => p_age_group,
        p_description     => p_description,
        p_max_teams       => p_max_teams,
        p_roster_limit    => p_roster_limit
    );

    -- Save tournament logo.
    UPDATE public.tournaments
    SET logo_url = NULLIF(BTRIM(p_logo_url), '')
    WHERE id = v_id;

    -- Set tournament structure.
    PERFORM public.set_tournament_structure(
        v_id,
        p_template,
        p_legs,
        p_tiebreakers,
        p_groups,
        p_advance_per_group
    );

    -- Apply public visibility when requested.
    IF p_visibility = 'public' THEN
        PERFORM public.set_tournament_visibility(
            v_id,
            p_visibility
        );
    END IF;

    -- Return tournament ID.
    RETURN v_id;
END;
$function$;


-- 5. Update function permissions.
REVOKE ALL ON FUNCTION public.create_tournament_with_structure(
    uuid, text, text, text, date,
    text, text, text, text, date,
    text, integer, integer, integer,
    text[], integer, integer, text, text
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_tournament_with_structure(
    uuid, text, text, text, date,
    text, text, text, text, date,
    text, integer, integer, integer,
    text[], integer, integer, text, text
) TO authenticated;


-- 6. Refresh PostgREST schema cache.
NOTIFY pgrst, 'reload schema';

COMMIT;
