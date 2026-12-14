
BEGIN;

-- 1. Create external source reference mapping table.
-- This preserves IDs from external systems such as Sanity
-- and maps them to their corresponding FlagStats records.

CREATE TABLE public.external_source_refs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    source_system text NOT NULL,
    entity_type text NOT NULL,
    external_id text NOT NULL,
    entity_id uuid NOT NULL,

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT external_source_refs_source_system_not_empty
        CHECK (length(btrim(source_system)) > 0),

    CONSTRAINT external_source_refs_entity_type_not_empty
        CHECK (length(btrim(entity_type)) > 0),

    CONSTRAINT external_source_refs_external_id_not_empty
        CHECK (length(btrim(external_id)) > 0),

    -- An external record can only be mapped once
    -- within a source system and entity type.
    CONSTRAINT external_source_refs_external_unique
        UNIQUE (source_system, entity_type, external_id),

    -- Prevent the same FlagStats entity from being
    -- mapped repeatedly to the same source system.
    CONSTRAINT external_source_refs_entity_unique
        UNIQUE (source_system, entity_type, entity_id)
);

-- 2. Add indexes for reverse lookups.
CREATE INDEX idx_external_source_refs_entity
    ON public.external_source_refs (entity_type, entity_id);

CREATE INDEX idx_external_source_refs_source
    ON public.external_source_refs (source_system, entity_type);

-- 3. Enable Row Level Security.
-- This is an internal mapping table, not public application data.
ALTER TABLE public.external_source_refs
    ENABLE ROW LEVEL SECURITY;

-- 4. Restrict direct access to the table.
REVOKE ALL ON TABLE public.external_source_refs
    FROM PUBLIC, anon, authenticated;

-- Allow the Supabase service role to access the mapping table.
GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.external_source_refs
    TO service_role;

-- 5. Document the table.
COMMENT ON TABLE public.external_source_refs IS
    'Maps external system record identifiers to FlagStats entity UUIDs.';

COMMENT ON COLUMN public.external_source_refs.source_system IS
    'External source system identifier, e.g. sanity or playpass.';

COMMENT ON COLUMN public.external_source_refs.entity_type IS
    'FlagStats entity type, e.g. team, league, tournament or fixture.';

COMMENT ON COLUMN public.external_source_refs.external_id IS
    'Original identifier from the external source system.';

COMMENT ON COLUMN public.external_source_refs.entity_id IS
    'UUID of the corresponding FlagStats record.';

-- 6. Refresh PostgREST schema cache.
NOTIFY pgrst, 'reload schema';

COMMIT;
