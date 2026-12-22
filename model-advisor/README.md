# Nexora Model Advisor

GitHub Pages app: https://xephaniahmwansa-pixel.github.io/Nexora-/model-advisor/

## Current features
- Manual PC profile: system RAM, CPU threads, GPU, dedicated VRAM, free storage and use case.
- Hardware-aware estimates that distinguish VRAM-resident, split GPU/system-RAM, and system-RAM-only placement.
- Dense and MoE discovery candidates; MoE active parameters are treated separately from total weight memory.
- Live Hugging Face GGUF repository discovery and automatic listing of individual GGUF files.
- Exact-match public benchmark evidence for RTX PRO 6000 Blackwell / Qwen3.8 125B (6B active), with no fabricated speed estimates for other combinations.
- AI-generated model recommendations through a protected Cloudflare Worker. The browser sends hardware facts to the Worker; the provider key remains server-side.

## Enable the AI explanation (optional)
The static GitHub Pages site cannot safely store an AI provider secret. Deploy the included `worker/worker.js` as a Cloudflare Worker:

1. In Cloudflare Dashboard, open **Workers & Pages** and create a Worker.
2. Paste the contents of `model-advisor/worker/worker.js` into its editor and deploy.
3. In Worker **Settings → Variables and Secrets**, add:
   - Secret `AI_API_KEY`: your API provider key.
   - Variable `AI_MODEL`: a model name supported by that provider.
   - Optional variable `AI_BASE_URL`: OpenAI-compatible API base URL, without `/chat/completions`. If omitted, it uses `https://api.openai.com/v1`.
4. Redeploy if the dashboard requests it.
5. Open the Nexora Model Advisor, enter your PC specs, paste the Worker URL into **Optional secure AI backend URL**, then click **Let AI choose models for my PC**.

The Worker only accepts browser requests from `https://xephaniahmwansa-pixel.github.io`. Never put `AI_API_KEY` in `index.html`, GitHub Pages settings, or any public repository file. An API provider account/key may have separate costs and is not included with ChatGPT subscriptions.

## Accuracy notes
This is a hybrid evidence-based system: deterministic memory-fit checks + live Hugging Face discovery + a protected AI explanation + benchmark evidence when an exact match exists. The AI receives the raw PC specifications and independently selects and ranks models. Hugging Face is queried afterward to attach real GGUF repository matches. The AI is instructed not to invent benchmark speeds; speed is described qualitatively unless an exact benchmark match is supplied.

Q4 weight sizes are planning estimates and vary by model/quantization. Context/KV cache, runtime buffers and OS use extra memory. A model split between VRAM and system RAM can run much slower than one fully resident in VRAM. Real speed depends on GPU architecture, memory bandwidth, CPU, PCIe, runtime, drivers, context and quantization.

Browser APIs cannot reliably detect exact GPU, VRAM, free disk, thermals or actual local inference speed. Hugging Face discovery requires internet access.

## Benchmark references
- RTX PRO 6000 Blackwell llama.cpp results: https://llamaperf.com/engine/llama-cpp/rtx-pro-6000-blackwell
- GPU benchmark suites: https://gpucompare.com/benchmarks
