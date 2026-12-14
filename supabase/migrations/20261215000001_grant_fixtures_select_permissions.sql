
-- Allow public and authenticated users to read fixtures.
GRANT SELECT ON TABLE public.fixtures TO anon;
GRANT SELECT ON TABLE public.fixtures TO authenticated;

-- Allow public and authenticated users to view fixtures through RLS.
CREATE POLICY "Public can view fixtures"
ON public.fixtures
FOR SELECT
TO anon, authenticated
USING (true);
