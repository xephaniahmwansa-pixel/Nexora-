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
  async fetch(request) {
    const headers = cors();
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (origin !== ALLOWED_ORIGIN) return new Response("Origin not allowed", { status: 403, headers });
    if (request.method !== "POST") return new Response("Use POST", { status: 405, headers });

    const raw = await request.text();
    if (raw.length > MAX_BODY) return new Response("Request too large", { status: 413, headers });

    let specs;
    try { specs = JSON.parse(raw); } catch { return new Response("Invalid JSON", { status: 400, headers }); }
    if (!specs || typeof specs.systemRamGB !== "number" || !specs.useCase) {
      return new Response("Expected raw PC specifications", { status: 400, headers });
    }

    const system = `You are the primary recommendation engine for Nexora Model Advisor. The user supplies raw PC specifications. YOU independently choose and rank suitable local language models. Do not select from a fixed shortlist and do not let a deterministic shortlist constrain your choices.

Consider a broad range of current model families and sizes, including dense and mixture-of-experts (MoE) models. For MoE, distinguish total parameters from active parameters: active parameters affect compute, but all quantized weights still need memory. Consider Q4_K_M as a practical starting quantization, plus smaller or larger quantizations where appropriate. Account for model weight memory, runtime buffers, context length and KV cache, GPU VRAM, system RAM, CPU, GPU architecture, memory bandwidth if known, free storage and PCIe/offload penalties.

Rank up to 8 recommendations from best practical fit to ambitious/experimental. Include a fast option and a higher-quality option when feasible. Distinguish fully in VRAM, split across VRAM and system RAM, and CPU/system-RAM execution. Leave reasonable headroom for the OS, runtime and KV cache. Never assume unknown hardware specifications. Never claim a model fits if its weight memory plus practical overhead cannot fit the available memory.

Do not invent tokens/sec or benchmark results. Unless an exact benchmark for the same hardware, model, quantization and runtime is provided, say benchmark unavailable and describe expected performance qualitatively. State assumptions and uncertainty clearly.

Return ONLY valid JSON in this schema:
{"summary":"...","assumptions":["..."],"recommendations":[{"model":"...","architecture":"dense or MoE","totalParameters":"...","activeParameters":"... or not applicable","quantization":"...","estimatedWeightMemoryGB":"...","placement":"VRAM / split / system RAM","fit":"comfortable / tight / experimental / not recommended","performance":"benchmark-backed value with source OR qualitative expectation; never fabricated","reason":"...","searchQuery":"exact model family name GGUF"}]}

Use clear caveats for memory estimates. Do not include markdown fences or text outside the JSON object.`;
    const messages = [
      { role: "system", content: system },
      { role: "user", content: "Analyse these raw PC specifications and independently choose model recommendations:\n" + JSON.stringify(specs) }
    ];

    if (!env.AI || typeof env.AI.run !== "function") {
      return new Response(JSON.stringify({ error: "Cloudflare Workers AI is not connected yet. Add an AI binding named AI in Worker Settings > Bindings, then retry." }), {
        status: 503, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" }
      });
    }

    let aiResult;
    try {
      aiResult = await env.AI.run("@cf/zai-org/glm-4.7-flash", {
        messages,
        max_tokens: 3500,
        temperature: 0.2
      });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Cloudflare Workers AI could not complete the recommendation. Check the AI binding, model availability and daily free allocation.", detail: String(error?.message || error).slice(0, 500) }), {
        status: 502, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" }
      });
    }

    const answerText = typeof aiResult === "string"
      ? aiResult
      : (aiResult?.response || aiResult?.result?.response || aiResult?.choices?.[0]?.message?.content || "");
    if (!answerText) {
      return new Response(JSON.stringify({ error: "Cloudflare Workers AI returned an empty response. Please try again." }), {
        status: 502, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" }
      });
    }

    const answerText = await upstream.text();
    if (!upstream.ok) {
      const message = upstream.status === 429 || upstream.status === 402
        ? "The free AI service is currently rate-limited or its free allowance is unavailable. Please wait and try again."
        : "The free AI service returned an error. Please try again later.";
      return new Response(JSON.stringify({ error: message, upstreamStatus: upstream.status }), {
        status: upstream.status === 429 || upstream.status === 402 ? 429 : 502,
        headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" }
      });
    }

    let answer = answerText.trim()
      .replace(/^\uFEFF/, "")
      .replace(/^```json\s*/i, "")
      .replace(/^```/, "")
      .replace(/```$/, "");
    let plan;
    try { plan = JSON.parse(answer); } catch {
      return new Response(JSON.stringify({ error: "The free AI returned an invalid recommendation format. Please try again.", raw: answer.slice(0, 1000) }), {
        status: 502, headers: { ...headers, "Content-Type": "application/json" }
      });
    }

    const recs = Array.isArray(plan.recommendations) ? plan.recommendations.slice(0, 8) : [];
    if (!recs.length) {
      return new Response(JSON.stringify({ error: "The AI did not return any model recommendations. Please try again." }), {
        status: 502, headers: { ...headers, "Content-Type": "application/json" }
      });
    }

    const enriched = await Promise.all(recs.map(async rec => {
      const q = String(rec.searchQuery || rec.model || "").slice(0, 160);
      if (!q) return { ...rec, repositories: [] };
      try {
        const r = await fetch("https://huggingface.co/api/models?search=" + encodeURIComponent(q) + "&filter=gguf&sort=downloads&direction=-1&limit=3");
        if (!r.ok) return { ...rec, repositories: [] };
        const repos = await r.json();
        return { ...rec, repositories: repos.slice(0, 3).map(x => ({
          id: x.id, downloads: x.downloads || 0, url: "https://huggingface.co/" + x.id
        })) };
      } catch { return { ...rec, repositories: [] }; }
    }));

    return new Response(JSON.stringify({
      summary: plan.summary || "",
      assumptions: Array.isArray(plan.assumptions) ? plan.assumptions : [],
      recommendations: enriched
    }), {
      headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" }
    });
  }
};
