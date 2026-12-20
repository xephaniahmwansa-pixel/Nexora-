Building Nexora

Requirements

- Android Studio or AndroidIDE
- Android SDK
- Android NDK
- CMake
- JDK 17
- Gradle

Native dependency

Nexora uses llama.cpp for on-device AI inference.

Before building, download the required llama.cpp version specified in "DEPENDENCIES.md".

Extract it into:

"app/src/main/cpp/llama.cpp/"

Make sure the folder contains the upstream "CMakeLists.txt".

Build

1. Clone or download the Nexora repository.
2. Add the required llama.cpp source as described above.
3. Open the project in Android Studio or AndroidIDE.
4. Allow Gradle to sync.
5. Build the Android app.

Notes

The llama.cpp source is kept separate from the Nexora repository to reduce repository size.