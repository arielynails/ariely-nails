-- Painel admin usa SUPABASE_SERVICE_ROLE_KEY na API
grant select, insert, update, delete on table public.services to service_role;
grant select, insert, update, delete on table public.portfolio_items to service_role;
grant select, insert, update, delete on table public.polish_colors to service_role;
grant select, insert, update, delete on table public.weekly_availability to service_role;
grant select, insert, update, delete on table public.availability_exceptions to service_role;
grant select, insert, update, delete on table public.appointments to service_role;