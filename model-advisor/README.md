# Nexora Model Advisor

GitHub Pages app: https://xephaniahmwansa-pixel.github.io/Nexora-/model-advisor/

## Current features
- Manual PC profile: system RAM, CPU threads, GPU, dedicated VRAM, free storage and use case.
- Hardware-aware estimates that distinguish VRAM-resident, split GPU/system-RAM, and system-RAM-only placement.
- Dense and MoE discovery candidates; MoE active parameters are treated separately from total weight memory.
- Live Hugging Face GGUF repository discovery and automatic listing of individual GGUF files.
- Exact-match public benchmark evidence for RTX PRO 6000 Blackwell / Qwen3.8 125B (6B active), with no fabricated speed estimates for other combinations.
- AI-generated model recommendations through a Cloudflare Worker using Pollinations' Classic text endpoint. No provider API key or account setup is required for this integration.

## Enable AI recommendations (free, no API key)

The GitHub Pages site calls the included Cloudflare Worker. The Worker sends the user's raw PC specifications to Pollinations Classic for AI model selection, then searches Hugging Face for matching GGUF repositories.

1. In Cloudflare Dashboard, open **Workers & Pages** and create a Worker.
2. Paste the complete contents of `model-advisor/worker/worker.js` into its editor and deploy.
3. No AI provider secret, `AI_API_KEY`, `AI_MODEL`, or `AI_BASE_URL` variables are required.
4. Copy the deployed Worker URL.
5. Open Nexora Model Advisor, enter PC specifications, paste the Worker URL into **Optional secure AI backend URL**, then click **Let AI choose models for my PC**.

The Worker accepts browser requests from `https://xephaniahmwansa-pixel.github.io`. The Pollinations Classic service is free and does not require an API key, but it is rate-limited and availability/quotas can change. If the free endpoint is busy or unavailable, wait and retry. Do not treat the service as an unlimited or guaranteed-uptime backend.

## How recommendations work

The AI receives the raw PC specifications and independently selects and ranks models; it is not given the website's deterministic shortlist. It considers dense and MoE architectures, total versus active parameters, quantization, weight memory, context/KV cache, VRAM, system RAM, CPU, GPU and offload. Hugging Face is queried afterward to attach real GGUF repository matches and downloadable files.

The AI is instructed not to invent benchmark speeds. Unless an exact benchmark for the same hardware, model, quantization and runtime is available, it should describe performance qualitatively. AI estimates can still be wrong; verify model file sizes and runtime requirements before downloading.

## Accuracy and privacy notes

Q4 weight sizes are planning estimates and vary by model/quantization. Context/KV cache, runtime buffers and OS use extra memory. A model split between VRAM and system RAM can run much slower than one fully resident in VRAM. Real speed depends on GPU architecture, memory bandwidth, CPU, PCIe, runtime, drivers, context and quantization.

Browser APIs cannot reliably detect exact GPU, VRAM, free disk, thermals or actual local inference speed. Hugging Face discovery requires internet access. PC specifications entered into the advisor are sent to the Cloudflare Worker and then to Pollinations for inference; do not submit sensitive information.

## Benchmark references
- RTX PRO 6000 Blackwell llama.cpp results: https://llamaperf.com/engine/llama-cpp/rtx-pro-6000-blackwell
- GPU benchmark suites: https://gpucompare.com/benchmarks
