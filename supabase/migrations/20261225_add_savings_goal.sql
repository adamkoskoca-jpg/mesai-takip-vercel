-- ANA PLAN AŞAMA 3: Finans sayfası birikim hedefi.
-- Yalnızca user_settings tablosuna bir alan ekler. RLS politikalarına dokunmaz.
alter table public.user_settings
  add column if not exists savings_goal numeric(12,2);
