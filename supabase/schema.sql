CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL CHECK (char_length(full_name) >= 3 AND char_length(full_name) <= 120),
  phone TEXT NOT NULL CHECK (char_length(phone) >= 10 AND char_length(phone) <= 20),
  email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  property_type TEXT NOT NULL CHECK (property_type IN ('casa', 'studio_loft', 'apartamento', 'outro')),
  lgpd_consent BOOLEAN NOT NULL DEFAULT TRUE CHECK (lgpd_consent = TRUE),
  status TEXT NOT NULL DEFAULT 'novo' CHECK (status IN ('novo', 'em_contato', 'convertido', 'arquivado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Deny public access" ON public.leads;
CREATE POLICY "Deny public access" ON public.leads
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
REVOKE ALL ON TABLE public.leads FROM anon, authenticated;
GRANT ALL ON TABLE public.leads TO service_role;

CREATE TABLE IF NOT EXISTS public.lead_rate_limits (
  ip_hash TEXT PRIMARY KEY,
  last_submitted_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE public.lead_rate_limits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Deny public rate-limit access" ON public.lead_rate_limits;
CREATE POLICY "Deny public rate-limit access" ON public.lead_rate_limits
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
REVOKE ALL ON TABLE public.lead_rate_limits FROM anon, authenticated;
GRANT ALL ON TABLE public.lead_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.consume_lead_rate_limit(p_ip_hash TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  admitted BOOLEAN;
BEGIN
  DELETE FROM public.lead_rate_limits
  WHERE last_submitted_at <= now() - INTERVAL '60 seconds';

  INSERT INTO public.lead_rate_limits (ip_hash, last_submitted_at)
  VALUES (p_ip_hash, now())
  ON CONFLICT (ip_hash) DO UPDATE
    SET last_submitted_at = EXCLUDED.last_submitted_at
    WHERE public.lead_rate_limits.last_submitted_at <= now() - INTERVAL '60 seconds'
  RETURNING TRUE INTO admitted;

  RETURN COALESCE(admitted, FALSE);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_lead_rate_limit(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_lead_rate_limit(TEXT) TO service_role;
