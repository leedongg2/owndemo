-- 2026-12-13: Cloudflare's SPF/DKIM/DMARC verdict for each message (see worker.js authSummary).
-- Apply before deploying the Worker that writes it (the Worker falls back if it's missing).
ALTER TABLE inbox ADD COLUMN auth TEXT;
