/**
 * Lê mensagens recentes (/start) e sugere TELEGRAM_CHAT_IDS.
 * Uso: node sync-chat-ids.mjs
 */
import "./load-env.mjs";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN ausente em .env.local");
  process.exit(1);
}

await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`, { method: "POST" });

const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
const data = await res.json();
if (!data.ok) {
  console.error("getUpdates falhou:", data.description ?? data);
  process.exit(1);
}

const ids = new Set();
const names = [];
for (const u of data.result ?? []) {
  const chat = u.message?.chat ?? u.my_chat_member?.chat;
  if (!chat?.id) continue;
  ids.add(String(chat.id));
  const label = [chat.first_name, chat.last_name, chat.username].filter(Boolean).join(" ");
  names.push(`${chat.id} (${label || "chat"})`);
}

if (!ids.size) {
  console.log("Nenhum chat ainda.");
  console.log("Abra https://t.me/ariely_nails_bot e envie /start (você e a Ariely).");
  console.log("Depois rode: node sync-chat-ids.mjs");
  process.exit(0);
}

const list = [...ids].join(",");
console.log("Chats encontrados:");
for (const n of names) console.log(" -", n);
console.log("\nCole no .env.local:");
console.log(`TELEGRAM_CHAT_IDS=${list}`);