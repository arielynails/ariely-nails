# Ariely Nails

Site portfólio + preços + cartela de esmaltes + agendamento online (30 dias), com suporte a **Português, Inglês, Espanhol e Francês** (detecção automática do navegador e seletor manual).

## Desenvolvimento local

```bash
npm install
cp env.template .env.local
# Edite .env.local quando o Supabase estiver linkado
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Sem Supabase, os **preços** usam dados embutidos; **agendamento** e **painel** precisam do banco.

## Supabase (CLI)

Quando fizer login na conta correta:

```bash
npx supabase login
npx supabase link --project-ref SEU_REF
npx supabase db push --remote --yes
```

No Dashboard, crie buckets públicos (ou com política de leitura pública):

- `portfolio` — fotos de trabalhos
- `polishes` — frasco e unha pintada

Preencha em `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (somente servidor)
- `ADMIN_PASSWORD` — acesso ao painel `/admin`

## Painel admin

- `/admin` — serviços/preços, horários semanais, lista de agendamentos
- Login com `ADMIN_PASSWORD` (depois podemos migrar para Supabase Auth)

## Telegram

Novos agendamentos disparam mensagem via API do Telegram se `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_IDS` estiverem configurados.

Para descobrir o `chat_id` de vocês dois:

```bash
cd telegram-bot
npm install
set TELEGRAM_BOT_TOKEN=seu_token
npm start
```

Envie `/start` ao bot no Telegram e copie os IDs para `TELEGRAM_CHAT_IDS` (separados por vírgula).

## Estrutura

- `src/app/[locale]/` — site público
- `src/app/api/` — disponibilidade, reservas, admin
- `supabase/migrations/` — schema PostgreSQL + preços iniciais
- `public/ariely-portrait.jpg` — foto da Ariely

## Contato no site

WhatsApp: [+34 603 854 786](https://wa.me/34603854786)