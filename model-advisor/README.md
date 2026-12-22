# Nexora Model Advisor

GitHub Pages app: https://xephaniahmwansa-pixel.github.io/Nexora-/model-advisor/

## Features
- Local browser test for logical CPU threads, an optional browser memory hint and a JavaScript workload score.
- Manual PC profile for system RAM, CPU threads, GPU name, dedicated VRAM, free storage and use case.
- Hardware lookup with two paths: search laptop models and variants by brand/model, or search CPU and GPU records independently and combine them into a custom PC profile.
- Selected hardware fills editable PC fields; unknown or variant-dependent values remain for the user to confirm.
- Hardware-aware model fit estimates distinguish VRAM-resident, split GPU/system-RAM and system-RAM-only placement.
- Dense and MoE discovery candidates, with active parameters distinguished from total weight memory.
- Live Hugging Face GGUF repository discovery and automatic listing of individual GGUF files.
- Benchmark speeds are displayed only for an exact stored hardware/model match; otherwise Nexora reports fit and placement without inventing tokens-per-second.

## Hardware data source

Nexora queries the public static JSON API from [GetTechAPI](https://github.com/GetTechAPI/TechAPI):
- CPUs: https://gettechapi.github.io/TechAPI/v1/cpus/search.json
- GPUs: https://gettechapi.github.io/TechAPI/v1/gpus/search.json
- Laptops: https://gettechapi.github.io/TechAPI/v1/laptops/search.json

No API key or paid AI backend is required. Search indexes are loaded on demand and cached in the current page session. Full records are requested only after a user selects a result.

**Data licence and attribution:** TechAPI data is licensed CC BY-SA 4.0. Attribution: [GetTechAPI / TechAPI](https://github.com/GetTechAPI/TechAPI). Adapted data must retain the share-alike terms. Nexora's own code is separate from the dataset licence.

The dataset includes thousands of CPU, GPU and laptop records, but verification coverage differs by collection. Laptop coverage is especially incomplete; many entries identify a product but do not contain a complete configuration. The database does not currently provide a dedicated prebuilt-desktop collection. For desktop towers, workstations and custom builds, use component search and manually confirm RAM, VRAM and storage.

## Model recommendations and accuracy

Q4 weight sizes are planning estimates and vary by model/quantization. Context/KV cache, runtime buffers and the operating system use additional memory. A model split between VRAM and system RAM can run much slower than one fully resident in VRAM. Real speed depends on GPU architecture, memory bandwidth, CPU, PCIe, runtime, drivers, context and quantization.

Browser APIs cannot reliably detect exact GPU, VRAM, free disk, thermals or actual local inference speed. Hugging Face discovery requires internet access. Hardware search queries go to GetTechAPI; model searches go to Hugging Face.

## Benchmark references
- RTX PRO 6000 Blackwell llama.cpp results: https://llamaperf.com/engine/llama-cpp/rtx-pro-6000-blackwell
- GPU benchmark suites: https://gpucompare.com/benchmarks
