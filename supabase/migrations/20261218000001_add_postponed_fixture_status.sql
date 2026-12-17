-- Add an explicit postponed state without conflating it with cancellation.
alter type public.fixture_status add value if not exists 'postponed';
