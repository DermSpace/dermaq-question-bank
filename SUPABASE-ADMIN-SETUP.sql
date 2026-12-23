-- DERMAQ admin dashboard support
-- Run in Supabase SQL Editor. This does not expose service-role credentials.
-- The profiles.role='admin' assignment is checked server-side by RLS.

-- Allow administrators to read and manage all question rows.
drop policy if exists "Admins manage questions" on public.questions;
create policy "Admins manage questions"
on public.questions for all
to authenticated
using (public.is_dermaq_admin())
with check (public.is_dermaq_admin());

drop policy if exists "Admins manage answer keys" on public.answer_keys;
create policy "Admins manage answer keys"
on public.answer_keys for all
to authenticated
using (public.is_dermaq_admin())
with check (public.is_dermaq_admin());

-- Students should never read answer_keys directly.
alter table public.answer_keys enable row level security;
drop policy if exists "Admins read answer keys" on public.answer_keys;
create policy "Admins read answer keys"
on public.answer_keys for select
to authenticated
using (public.is_dermaq_admin());

-- Public users can read only published question content.
drop policy if exists "Published questions are viewable by everyone" on public.questions;
create policy "Published questions are viewable by everyone"
on public.questions for select
to anon, authenticated
using (status = 'published' or public.is_dermaq_admin());

-- IMPORTANT: this initial dashboard intentionally does not implement student-side
-- answer submission/marking. Do not expose correct_indices to the browser.
