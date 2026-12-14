BEGIN;

ALTER TABLE public.external_source_refs
ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.external_source_refs.metadata IS
'Additional source-specific metadata associated with an imported entity.';

COMMIT;