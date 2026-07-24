// 聽見｜Cloudflare Workers 版代理（Vercel 與這個選一個就好）
// 部署後把 index.html 裡的 fetch("/api/ask") 改成 fetch("https://你的worker網址/ask")
// 並把下面的 ALLOWED_ORIGIN 改成你放 index.html 的網域。

const ALLOWED_ORIGIN = "https://你的網域";
const MODEL = "claude-sonnet-5";
const MAX_CHARS = 800;

// SYSTEM 與 api/ask.js 完全相同，改一邊記得改另一邊
const SYSTEM = `（把 api/ask.js 裡的 SYSTEM 字串原封不動複製到這裡）`;

const cors = {
  "access-control-allow-origin": ALLOWED_ORIGIN,
  "access-control-allow-headers": "content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST" || !new URL(request.url).pathname.endsWith("/ask")) {
      return new Response("not found", { status: 404, headers: cors });
    }

    const body = await request.json().catch(() => ({}));
    const question = String(body.question || "").trim();
    if (!question || question.length > MAX_CHARS) {
      return json({ error: "說得太長了，或什麼都沒說。" }, 400);
    }

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1200,
        system: SYSTEM,
        messages: [{ role: "user", content: question }],
      }),
    });
    if (!r.ok) return json({ error: "沒有接上。等一下再問。" }, 502);

    const data = await r.json();
    const raw = data.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .replace(/```json|```/g, "")
      .trim();
    try {
      return json(JSON.parse(raw), 200);
    } catch (e) {
      return json({ error: "這一次沒聽清楚。再問一次。" }, 502);
    }
  },
};

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" },
  });
}
