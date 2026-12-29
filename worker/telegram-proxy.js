/**
 * Free Cloudflare Worker proxy for Telegram order requests (no online payments).
 * Store secrets in Cloudflare Worker env (NEVER commit tokens or put them in HTML/JS):
 *   wrangler secret put TELEGRAM_BOT_TOKEN
 *   wrangler secret put TELEGRAM_CHAT_ID
 * Optional: ALLOWED_ORIGIN = "https://bumbum-bum.github.io"
 */
export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    try {
      const payload = await request.json();
      const business = String(payload.business_name || "Demo").slice(0, 120);
      const name = String(payload.name || "—").slice(0, 120);
      const contact = String(payload.contact || "—").slice(0, 120);
      const items = Array.isArray(payload.items) ? payload.items.slice(0, 30) : [];
      const comment = String(payload.comment || "—").slice(0, 500);

      const lines = [
        `Новая заявка (без оплаты)`,
        `Бизнес: ${business}`,
        `Имя: ${name}`,
        `Контакт: ${contact}`,
        items.length ? `Позиции:\n${items.map((i) => `- ${String(i).slice(0, 120)}`).join("\n")}` : `Позиции: не выбраны`,
        `Комментарий: ${comment}`,
      ];
      const text = lines.join("\n");

      const tgRes = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
        }),
      });

      const tgData = await tgRes.json();
      if (!tgRes.ok || !tgData.ok) {
        return new Response(JSON.stringify({ ok: false, error: "Telegram API error" }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch {
      return new Response(JSON.stringify({ ok: false, error: "Invalid request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
