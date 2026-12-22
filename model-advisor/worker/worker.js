const ALLOWED_ORIGIN = "https://xephaniahmwansa-pixel.github.io";
const MAX_BODY = 12000;

function cors(origin) {
  const allowed = origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (origin !== ALLOWED_ORIGIN) return new Response("Origin not allowed", { status: 403, headers });
    if (request.method !== "POST") return new Response("Use POST", { status: 405, headers });
    if (!env.AI_API_KEY || !env.AI_MODEL) return new Response("Server AI configuration is incomplete", { status: 503, headers });
    const raw = await request.text();
    if (raw.length > MAX_BODY) return new Response("Request too large", { status: 413, headers });
    let payload;
    try { payload = JSON.parse(raw); } catch { return new Response("Invalid JSON", { status: 400, headers }); }
    const facts = payload && payload.hardware && Array.isArray(payload.models) ? payload : null;
    if (!facts) return new Response("Expected hardware and models", { status: 400, headers });

    const system = "You are Nexora Model Advisor, a careful local-LLM hardware analyst. Explain only what follows from supplied facts. Never invent benchmark speeds, hardware specifications, model file sizes, or compatibility. Distinguish GPU-resident models from split GPU/system-RAM and CPU-only loading. Treat MoE active parameters as a speed clue, not as total weight memory. Flag uncertainty, context/KV-cache overhead, memory bandwidth, PCIe and runtime/driver dependencies. Do not override a model marked as not fitting. Give concise ranked recommendations and explain tradeoffs.";
    const user = JSON.stringify(facts);
    const base = (env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.AI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.AI_MODEL,
        temperature: 0.2,
        messages: [{ role: "system", content: system }, { role: "user", content: user }]
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) return new Response(JSON.stringify({ error: "AI provider request failed", status: response.status }), { status: 502, headers: { ...headers, "Content-Type": "application/json" } });
    const answer = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (!answer) return new Response(JSON.stringify({ error: "AI provider returned no answer" }), { status: 502, headers: { ...headers, "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ answer }), { headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
};
