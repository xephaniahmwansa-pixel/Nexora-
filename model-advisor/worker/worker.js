const ALLOWED_ORIGIN = "https://xephaniahmwansa-pixel.github.io";
const MAX_BODY = 12000;

function cors() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const headers = cors();
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (origin !== ALLOWED_ORIGIN) return new Response("Origin not allowed", { status: 403, headers });
    if (request.method !== "POST") return new Response("Use POST", { status: 405, headers });
    if (!env.AI_API_KEY || !env.AI_MODEL) return new Response("Server AI configuration is incomplete", { status: 503, headers });
    const raw = await request.text();
    if (raw.length > MAX_BODY) return new Response("Request too large", { status: 413, headers });
    let specs;
    try { specs = JSON.parse(raw); } catch { return new Response("Invalid JSON", { status: 400, headers }); }
    if (!specs || typeof specs.systemRamGB !== "number" || !specs.useCase) {
      return new Response("Expected raw PC specifications", { status: 400, headers });
    }

    const system = `You are the primary recommendation engine for Nexora Model Advisor. The user supplies PC specifications. YOU choose the models; do not select from a supplied shortlist because none is supplied. Consider current families you know, including dense and mixture-of-experts models, small through workstation-scale, chat and coding. Consider total parameter count AND active parameters for MoE, quantization options (Q4_K_M as a practical default, plus lower/higher quantizations where useful), model file memory, runtime/KV cache overhead, context length, GPU VRAM, system RAM, CPU, GPU architecture, memory bandwidth if known, storage and PCIe/offload. Rank up to 8 recommendations from best practical fit to ambitious/experimental. Include at least one fast option and one quality option when feasible. Never assume an unknown GPU specification. Never invent exact tokens/sec: only state a speed range if a supplied benchmark exactly matches hardware/model/quantization/runtime; otherwise say benchmark unavailable and describe likely bottlenecks qualitatively. Separate 'fits mostly in VRAM', 'split across VRAM and system RAM', and 'CPU/system RAM'. Be conservative about memory: leave OS/runtime and KV-cache headroom. If insufficient details, state assumptions and ask for missing data. Return ONLY valid JSON with this schema: {"summary":"...","assumptions":["..."],"recommendations":[{"model":"...","architecture":"dense or MoE","totalParameters":"...","activeParameters":"... or not applicable","quantization":"...","estimatedWeightMemoryGB":"...","placement":"VRAM / split / system RAM","fit":"comfortable / tight / experimental / not recommended","performance":"benchmark-backed value with source OR qualitative expectation; never fabricated","reason":"...","searchQuery":"model family exact name GGUF"}]}. Use numeric GB estimates as strings with clear caveats. Do not recommend a model as fitting if it cannot reasonably fit even with split memory.`;
    const base = (env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.AI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.AI_MODEL,
        temperature: 0.15,
        messages: [{ role: "system", content: system }, { role: "user", content: "Analyse these raw PC specifications and independently choose model recommendations:\\n" + JSON.stringify(specs) }]
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) return new Response(JSON.stringify({ error: "AI provider request failed", status: response.status }), { status: 502, headers: { ...headers, "Content-Type": "application/json" } });
    let answer = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (!answer) return new Response(JSON.stringify({ error: "AI provider returned no answer" }), { status: 502, headers: { ...headers, "Content-Type": "application/json" } });
    answer = answer.trim().replace(/^\`\`\`json\\s*/i, "").replace(/^\`\`\`/, "").replace(/\`\`\`$/, "");
    let plan;
    try { plan = JSON.parse(answer); } catch {
      return new Response(JSON.stringify({ error: "AI returned an invalid recommendation format. Try again.", raw: answer.slice(0, 1200) }), { status: 502, headers: { ...headers, "Content-Type": "application/json" } });
    }
    const recs = Array.isArray(plan.recommendations) ? plan.recommendations.slice(0, 8) : [];
    const enriched = await Promise.all(recs.map(async rec => {
      const q = String(rec.searchQuery || rec.model || "").slice(0, 160);
      if (!q) return { ...rec, repositories: [] };
      try {
        const r = await fetch("https://huggingface.co/api/models?search=" + encodeURIComponent(q) + "&filter=gguf&sort=downloads&direction=-1&limit=3");
        if (!r.ok) return { ...rec, repositories: [] };
        const repos = await r.json();
        return { ...rec, repositories: repos.slice(0, 3).map(x => ({ id: x.id, downloads: x.downloads || 0, url: "https://huggingface.co/" + x.id })) };
      } catch { return { ...rec, repositories: [] }; }
    }));
    return new Response(JSON.stringify({ summary: plan.summary || "", assumptions: plan.assumptions || [], recommendations: enriched }), { headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
};
