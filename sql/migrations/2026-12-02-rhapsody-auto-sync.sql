-- ============================================================================
-- Rhapsody of Realities: daily auto-import (English + German)
-- Run once in Supabase → SQL Editor. Safe to run again.
-- The daily job (/api/cron/rhapsody) fills these from read.rhapsodyofrealities.org.
-- Empty German fields fall back to the English text.
-- ============================================================================
alter table public.rhapsody_entries add column if not exists prayer_label text;
alter table public.rhapsody_entries add column if not exists prayer text;
alter table public.rhapsody_entries add column if not exists further_study text;
alter table public.rhapsody_entries add column if not exists title_de text;
alter table public.rhapsody_entries add column if not exists scripture_reference_de text;
alter table public.rhapsody_entries add column if not exists body_de text;
alter table public.rhapsody_entries add column if not exists prayer_label_de text;
alter table public.rhapsody_entries add column if not exists prayer_de text;
alter table public.rhapsody_entries add column if not exists further_study_de text;
