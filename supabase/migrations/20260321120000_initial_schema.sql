-- Ariely Nails — schema inicial
-- Após `supabase link`, aplique com: supabase db push

create extension if not exists "pgcrypto";

-- Tipos
create type public.appointment_status as enum ('pending', 'confirmed', 'cancelled');

-- Serviços / preços (títulos multilíngues em JSON)
create table public.services (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  price_cents integer not null check (price_cents >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.polish_colors (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null,
  polish_image_path text not null,
  nail_image_path text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Horário semanal (0 = domingo … 6 = sábado)
create table public.weekly_availability (
  id uuid primary key default gen_random_uuid(),
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_minutes smallint not null default 60 check (slot_minutes between 15 and 240),
  is_open boolean not null default true,
  unique (day_of_week)
);

-- Exceções por data (folga ou horário especial)
create table public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  exception_date date not null unique,
  is_closed boolean not null default true,
  start_time time,
  end_time time,
  note text
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  client_name text not null,
  client_phone text not null,
  client_email text,
  notes text,
  locale text not null default 'pt',
  status public.appointment_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint appointments_time_valid check (ends_at > starts_at)
);

create index appointments_starts_at_idx on public.appointments (starts_at);
create index appointments_status_idx on public.appointments (status);

alter table public.services enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.polish_colors enable row level security;
alter table public.weekly_availability enable row level security;
alter table public.availability_exceptions enable row level security;
alter table public.appointments enable row level security;

-- Leitura pública do catálogo
create policy "services_public_read"
  on public.services for select to anon, authenticated
  using (is_active = true);

create policy "portfolio_public_read"
  on public.portfolio_items for select to anon, authenticated
  using (is_active = true);

create policy "polish_public_read"
  on public.polish_colors for select to anon, authenticated
  using (is_active = true);

create policy "weekly_public_read"
  on public.weekly_availability for select to anon, authenticated
  using (true);

create policy "exceptions_public_read"
  on public.availability_exceptions for select to anon, authenticated
  using (true);

-- Clientes podem criar agendamento (validação extra na API)
create policy "appointments_insert_anon"
  on public.appointments for insert to anon, authenticated
  with check (true);

-- Sem leitura de agendamentos pelo anon (privacidade)
-- Admin usa service_role na API

-- Storage buckets (criar no dashboard ou via CLI)
-- portfolio, polishes — políticas configuradas após upload admin

-- Dados iniciais
insert into public.services (title, price_cents, sort_order) values
  ('{"pt":"Esmaltação semipermanente","en":"Semi-permanent polish","es":"Esmaltado semipermanente","fr":"Vernis semi-permanent"}', 1500, 1),
  ('{"pt":"Semipermanente com reforço","en":"Semi-permanent with reinforcement","es":"Semipermanente con refuerzo","fr":"Semi-permanent avec renfort"}', 2000, 2),
  ('{"pt":"Unhas acrílicas","en":"Acrylic nails","es":"Uñas acrílicas","fr":"Ongles acryliques"}', 2000, 3),
  ('{"pt":"Soft gel","en":"Soft gel","es":"Soft gel","fr":"Soft gel"}', 3000, 4),
  ('{"pt":"Molde dual form","en":"Dual form mold","es":"Molde dual form","fr":"Moule dual form"}', 3500, 5),
  ('{"pt":"Manutenção de qualquer modelo","en":"Maintenance (any style)","es":"Mantenimiento de cualquier modelo","fr":"Entretien (tout modèle)"}', 1500, 6),
  ('{"pt":"Retirada de qualquer modelo","en":"Removal (any style)","es":"Retirada de cualquier modelo","fr":"Retrait (tout modèle)"}', 1000, 7),
  ('{"pt":"Reforço com gel","en":"Gel reinforcement","es":"Refuerzo con gel","fr":"Renfort gel"}', 1000, 8),
  ('{"pt":"Reforço com acrílico","en":"Acrylic reinforcement","es":"Refuerzo con acrílico","fr":"Renfort acrylique"}', 1500, 9);

insert into public.weekly_availability (day_of_week, start_time, end_time, slot_minutes, is_open) values
  (0, '00:00', '00:00', 60, false),
  (1, '09:00', '18:00', 60, true),
  (2, '09:00', '18:00', 60, true),
  (3, '09:00', '18:00', 60, true),
  (4, '09:00', '18:00', 60, true),
  (5, '09:00', '18:00', 60, true),
  (6, '10:00', '14:00', 60, true);

grant select on public.services to anon, authenticated;
grant select on public.portfolio_items to anon, authenticated;
grant select on public.polish_colors to anon, authenticated;
grant select on public.weekly_availability to anon, authenticated;
grant select on public.availability_exceptions to anon, authenticated;
grant insert on public.appointments to anon, authenticated;