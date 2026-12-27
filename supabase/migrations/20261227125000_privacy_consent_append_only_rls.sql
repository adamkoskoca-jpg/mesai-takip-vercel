drop function if exists public.record_privacy_consent(text,boolean,text,text);
grant insert on public.privacy_consent_events to authenticated;
drop policy if exists privacy_consent_events_insert_own on public.privacy_consent_events;
create policy privacy_consent_events_insert_own on public.privacy_consent_events
 for insert to authenticated
 with check (auth.uid() = user_id and purpose in ('gemini_ai','marketing'));
