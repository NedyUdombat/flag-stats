
-- Allow public and authenticated users to read results.
GRANT SELECT ON TABLE public.results TO anon;
GRANT SELECT ON TABLE public.results TO authenticated;

-- Allow public and authenticated users to view results.
CREATE POLICY "Public can view results"
ON public.results
FOR SELECT
TO anon, authenticated
USING (true);
