alter table public.services
  add column if not exists wear_duration jsonb,
  add column if not exists maintenance_enabled boolean not null default false,
  add column if not exists maintenance_price_cents integer check (maintenance_price_cents is null or maintenance_price_cents >= 0),
  add column if not exists maintenance_duration_minutes integer check (
    maintenance_duration_minutes is null or maintenance_duration_minutes between 15 and 600
  );

comment on column public.services.wear_duration is 'Quanto tempo o serviço dura na unha (texto por idioma)';
comment on column public.services.maintenance_enabled is 'Oferece manutenção como subserviço';

alter table public.appointments
  add column if not exists service_variant text not null default 'primary'
    check (service_variant in ('primary', 'maintenance'));

update public.services
  set is_active = false, updated_at = now()
  where (title->>'pt') ilike '%manutenção de qualquer%'
     or (title->>'pt') ilike '%retirada de qualquer%';

update public.services
  set wear_duration = '{"pt":"2–3 semanas","en":"2–3 weeks","es":"2–3 semanas","fr":"2–3 semaines"}'::jsonb,
      maintenance_enabled = true,
      maintenance_price_cents = 1000,
      maintenance_duration_minutes = 60
  where (title->>'pt') ilike '%esmaltação semipermanente%'
    and (title->>'pt') not ilike '%reforço%';