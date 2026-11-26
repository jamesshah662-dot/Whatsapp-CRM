-- ============================================================
-- 061_jamescode_defaults
--
-- Customizes instance-wide schema defaults for JamesCode CRM:
--   1. Set default deal currency on accounts and deals to 'INR' (₹).
--   2. Default whatsapp_config.mirror_inbound_media to FALSE so
--      Supabase free-tier storage stays lean unless an admin opts in.
-- ============================================================

ALTER TABLE public.accounts
  ALTER COLUMN default_currency SET DEFAULT 'INR';

ALTER TABLE public.deals
  ALTER COLUMN currency SET DEFAULT 'INR';

ALTER TABLE public.whatsapp_config
  ALTER COLUMN mirror_inbound_media SET DEFAULT FALSE;

COMMENT ON COLUMN public.whatsapp_config.mirror_inbound_media IS
  'When true, the inbound webhook copies received media into the chat-media bucket so it outlives Meta''s ~30-day retention. Defaults to false on JamesCode CRM to preserve storage.';
