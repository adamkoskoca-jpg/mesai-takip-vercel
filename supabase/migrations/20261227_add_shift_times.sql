-- Vardiya kayıtlarına başlangıç ve bitiş saati ekler.
-- Mevcut satırlar boş kalır; geriye dönük saat verisi üretilmez.
-- RLS politikalarına dokunmaz. Birden fazla kez çalıştırılabilir.
alter table public.shift_days
  add column if not exists start_time time,
  add column if not exists end_time time,
  add column if not exists crosses_midnight boolean default false;
