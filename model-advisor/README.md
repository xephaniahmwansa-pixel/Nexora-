# Nexora Model Advisor (GitHub Pages)

Open index.html to use the browser-based advisor.

## Publish
In repository Settings, open Pages → Build and deployment → Deploy from a branch, choose main and / (root), then save. The site will be available at:

https://xephaniahmwansa-pixel.github.io/Nexora-/model-advisor/

## Features
- Browser-based PC test using reported logical CPU threads, optional browser memory hint, and a JavaScript workload benchmark.
- Hardware capability estimate and model-size guidance.
- Starter GGUF catalogue with Q4_K_M suggestions.
- Live Hugging Face GGUF repository search and file links.
- No server, build step, API key, or installation required.

## Limitations
Browsers cannot reliably reveal exact CPU/GPU models, dedicated VRAM, free disk space, or real inference speed. This site does not benchmark actual model tokens per second or detect CUDA/Vulkan support. RAM and speed are estimates only. Downloads go to the browser's normal download location. Hugging Face search requires internet access.
