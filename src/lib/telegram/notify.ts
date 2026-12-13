type BookingPayload = {
  clientName: string;
  clientPhone: string;
  serviceTitle: string;
  startsAt: string;
  locale: string;
  notes?: string;
};

export async function notifyTelegramBooking(payload: BookingPayload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = process.env.TELEGRAM_CHAT_IDS?.split(",").map((s) => s.trim()).filter(Boolean);
  if (!token || !chatIds?.length) return { ok: false, skipped: true };

  const when = new Date(payload.startsAt).toLocaleString(payload.locale, {
    dateStyle: "full",
    timeStyle: "short",
  });

  const text = [
    "💅 Novo agendamento · Ariely Nails",
    "",
    `Serviço: ${payload.serviceTitle}`,
    `Data: ${when}`,
    `Cliente: ${payload.clientName}`,
    `WhatsApp/Tel: ${payload.clientPhone}`,
    payload.notes ? `Obs: ${payload.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const results = await Promise.all(
    chatIds.map(async (chatId) => {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
      });
      return res.ok;
    })
  );

  return { ok: results.every(Boolean) };
}