-- Buckets para fotos (executar após link do projeto)
insert into storage.buckets (id, name, public)
values
  ('portfolio', 'portfolio', true),
  ('polishes', 'polishes', true)
on conflict (id) do nothing;