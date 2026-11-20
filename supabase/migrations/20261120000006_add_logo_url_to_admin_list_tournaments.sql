
BEGIN;

-- 1. Drop the existing function.
DROP FUNCTION public.admin_list_tournaments(
    text,
    text,
    uuid,
    integer,
    integer
);

-- 2. Recreate with logo_url included.
CREATE FUNCTION public.admin_list_tournaments(
    p_q text DEFAULT NULL,
    p_status text DEFAULT NULL,
    p_league_id uuid DEFAULT NULL,
    p_limit integer DEFAULT 20,
    p_offset integer DEFAULT 0
)
RETURNS TABLE(
    id uuid,
    name text,
    slug text,
    league_id uuid,
    league_name text,
    format text,
    gender_category text,
    age_group text,
    season text,
    start_date date,
    end_date date,
    is_one_day boolean,
    logo_url text,
    status text,
    max_teams integer,
    approved_teams integer,
    pending_teams integer,
    deleted boolean,
    can_manage boolean,
    total_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO public
AS $function$

    WITH base AS (
        SELECT
            t.id,
            t.name,
            t.slug::text AS slug,
            t.league_id,
            l.name AS league_name,
            t.format,
            t.gender_category,
            t.age_group,
            t.season,
            t.start_date,
            t.end_date,
            t.is_one_day,
            t.logo_url,
            t.status::text AS status,
            t.max_teams::int AS max_teams,
            t.deleted_at,

            (
                SELECT count(*)::int
                FROM public.tournament_registrations r
                WHERE r.tournament_id = t.id
                  AND r.status = 'approved'
            ) AS approved_teams,

            (
                SELECT count(*)::int
                FROM public.tournament_registrations r
                WHERE r.tournament_id = t.id
                  AND r.status = 'pending'
            ) AS pending_teams

        FROM public.tournaments t
        JOIN public.leagues l ON l.id = t.league_id

        WHERE public.can_manage_tournament(t.id)
          AND (
              p_league_id IS NULL
              OR t.league_id = p_league_id
          )
          AND (
              coalesce(p_q, '') = ''
              OR position(lower(p_q) IN lower(t.name)) > 0
              OR position(lower(p_q) IN lower(t.slug::text)) > 0
          )
    ),

    filtered AS (
        SELECT *
        FROM base b
        WHERE CASE
            WHEN p_status = 'deleted'
                THEN b.deleted_at IS NOT NULL
                     AND public.is_platform_admin()

            WHEN coalesce(p_status, 'all') = 'all'
                THEN b.deleted_at IS NULL

            ELSE b.deleted_at IS NULL
                 AND b.status = p_status
        END
    )

    SELECT
        f.id,
        f.name,
        f.slug,
        f.league_id,
        f.league_name,
        f.format,
        f.gender_category,
        f.age_group,
        f.season,
        f.start_date,
        f.end_date,
        f.is_one_day,
        f.logo_url,
        f.status,
        f.max_teams,
        f.approved_teams,
        f.pending_teams,
        f.deleted_at IS NOT NULL,
        true,
        count(*) OVER ()

    FROM filtered f

    ORDER BY f.start_date DESC, f.name

    LIMIT least(greatest(p_limit, 1), 100)
    OFFSET greatest(p_offset, 0);

$function$;

-- 3. Restore execution permissions.
REVOKE ALL ON FUNCTION public.admin_list_tournaments(
    text, text, uuid, integer, integer
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_list_tournaments(
    text, text, uuid, integer, integer
) TO authenticated;

-- 4. Reload PostgREST schema cache.
NOTIFY pgrst, 'reload schema';

COMMIT;
