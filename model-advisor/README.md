# Nexora Model Advisor (GitHub Pages)

Open `index.html` to use the browser-based advisor.

## Publish
GitHub Pages → Build and deployment → Deploy from a branch → `main` and `/ (root)`.

Site: https://xephaniahmwansa-pixel.github.io/Nexora-/model-advisor/

## Current features
- Manual PC hardware profile: system RAM, CPU threads, GPU name, dedicated VRAM, free storage and intended use.
- Hardware-aware memory placement estimates that distinguish GPU-resident, GPU + system-RAM split, and system-RAM-only loading.
- Dense vs. mixture-of-experts (MoE) model awareness, including a 125B / 6B-active MoE discovery candidate.
- Live Hugging Face GGUF repository discovery and automatic listing of individual GGUF files.
- A benchmark evidence card for a directly matched RTX PRO 6000 Blackwell / Qwen3.8 125B (6B active) llama.cpp result.
- Browser-only quick test and starter catalogue.

## Important accuracy and AI status
This is currently a **hybrid evidence-based matching engine**, not a connected generative-AI service. It combines deterministic hardware/memory rules, live Hugging Face model discovery, and a cited public benchmark where an exact match is available. It deliberately does not invent tokens-per-second for unbenchmarked hardware/model pairs.

A true AI reasoning service still needs a protected backend (for example, a Cloudflare Worker) and a server-side AI provider key. Do not put provider secrets in GitHub Pages JavaScript. Once a backend is deployed, the advisor can send sanitized hardware/model facts to it for an AI explanation while retaining the deterministic fit checks as the source of truth.

## Limitations
- Q4 weight sizes are planning estimates; actual GGUF file sizes differ by model, quantization and publisher.
- Fit estimates reserve memory for the OS/runtime but cannot guarantee successful loading. Context length, KV cache, driver, backend, CPU memory bandwidth, PCIe and runtime settings all matter.
- A model that fits across GPU VRAM and system RAM may be much slower than one fully resident in VRAM.
- Benchmark speed is only shown for the exact matched published profile; it is not a universal guarantee.
- Browser APIs cannot reliably detect exact GPU, VRAM, free disk, thermal state or actual local inference speed.
- Hugging Face search requires internet access.

## Benchmark evidence
- RTX PRO 6000 Blackwell llama.cpp results: https://llamaperf.com/engine/llama-cpp/rtx-pro-6000-blackwell
- General GPU/model benchmark suites: https://gpucompare.com/benchmarks
