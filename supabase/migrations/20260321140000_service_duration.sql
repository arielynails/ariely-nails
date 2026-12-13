alter table public.services
  add column if not exists duration_minutes integer not null default 180
    check (duration_minutes between 15 and 600);

comment on column public.services.duration_minutes is 'Duração do atendimento em minutos';

update public.services set duration_minutes = 60
  where (title->>'pt') ilike '%retirada%';

update public.services set duration_minutes = 60
  where (title->>'pt') ilike '%reforço%';

update public.services set duration_minutes = 120
  where (title->>'pt') ilike '%manutenção%';

update public.services set duration_minutes = 180
  where duration_minutes = 180
    and (title->>'pt') not ilike '%retirada%'
    and (title->>'pt') not ilike '%reforço%'
    and (title->>'pt') not ilike '%manutenção%';