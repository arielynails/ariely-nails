import "./load-env.mjs";

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatIds = process.env.TELEGRAM_CHAT_IDS?.split(",").map((s) => s.trim()).filter(Boolean);

if (!token || !chatIds?.length) {
  console.error("Configure TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_IDS em .env.local");
  process.exit(1);
}

const text =
  "✅ Teste Ariely Nails\n\nQuando um cliente fizer agendamento no site, vocês recebem uma mensagem assim.";

let ok = 0;
for (const chatId of chatIds) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  const data = await res.json();
  if (data.ok) ok++;
  else console.error(`Falha chat ${chatId}:`, data.description);
}

console.log(ok === chatIds.length ? "Teste enviado para os dois chats." : `Enviado ${ok}/${chatIds.length}`);