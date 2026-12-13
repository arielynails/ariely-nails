/**
 * Bot auxiliar — mostra o chat_id e reenvia confirmações.
 * 1. Crie um bot com @BotFather e copie o token para TELEGRAM_BOT_TOKEN.
 * 2. npm install && TELEGRAM_BOT_TOKEN=... npm start
 * 3. Envie /start ao bot — ele responde com seu chat_id (coloque em TELEGRAM_CHAT_IDS no site).
 */
import { Telegraf } from "telegraf";
import "./load-env.mjs";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("Defina TELEGRAM_BOT_TOKEN");
  process.exit(1);
}

const bot = new Telegraf(token);

bot.start((ctx) => {
  const id = ctx.chat?.id;
  ctx.reply(
    `Olá! Seu chat_id é: ${id}\n\nAdicione este número em TELEGRAM_CHAT_IDS no .env.local do site para receber avisos de agendamento.`
  );
});

bot.command("id", (ctx) => ctx.reply(String(ctx.chat?.id)));

bot.launch().then(() => console.log("Bot Ariely Nails online"));

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));