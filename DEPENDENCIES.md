Nexora – Build Dependencies

Required dependency

Library: llama.cpp
Required version: v1.1.1
Build version identifier: 1.1.1-dev

Installation

1. Download the required llama.cpp source from the official repository.

2. Select the "v1.1.1" release/tag.

3. Extract the source.

4. Place the extracted folder inside:
   
   "app/src/main/cpp/llama.cpp/"

5. Ensure the folder contains the upstream "CMakeLists.txt".

Important

Nexora's native CMake configuration expects the dependency at:

"app/src/main/cpp/llama.cpp/"

Using a different version may cause build errors or compatibility issues.

Official source: https://github.com/ggml-org/llama.cpp