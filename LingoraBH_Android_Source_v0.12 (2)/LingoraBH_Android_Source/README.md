# Lingora BH — Android source 0.12.0 (NOT A FINAL RELEASE)

This repository contains a native Android Java WebView shell and an offline Arabic-first English-learning frontend. It is **not** the final app described in the product specification: it does not contain a 3D game engine, complete CEFR curriculum, generative AI dialogue backend, distinct licensed child/adult voice sets, validated speech assessment, photo OCR, or managed school cloud accounts. No installable APK has been built or device-tested in this environment.

## What's new in 0.12.0

- GitHub Actions workflow runs browser regression checks BEFORE Android compilation, preventing an APK from being published as a passing build when the checks fail.
- Workflow configures Java 17, Android API 35, Gradle 8.9, builds `assembleDebug`, checks the APK is present, and uploads it as an artifact.
- Browser tests now use Chromium installed by Playwright on GitHub, or `/usr/bin/chromium` when available locally.
- Additional static integrity test checks HTML accessibility basics, offline storage, Android manifest security settings, and workflow existence.
- Existing learning features and visual identity were preserved; no claim is made that these changes implement missing advanced educational systems.

## To run the Android build

1. Make a separate **LingoraBH** repository (do not upload to the fishing app repository).
2. Place the **contents** of this source directory at the new repository root, including the hidden `.github` directory.
3. GitHub Actions → **Lingora BH Android build and quality checks** → **Run workflow**.
4. If it passes, download the artifact `LingoraBH-debug-APK` and install the contained `app-debug.apk` on a test Android device.
5. Inspect workflow logs if a test/build fails. Debug builds are for testing, not final production releases. A signed release requires a protected signing key and further QA.

**Important:** HTML browser tests cannot verify Android native TTS, speech recognition, file-picking, hardware compatibility, 3D performance, camera, network, privacy or accessibility across physical devices.

## Tests

`python tests/test_source_integrity.py` for static checks, plus `python tests/test_lingora_11.py` (and prior browser scripts) with Playwright/Chromium installed. Browser tests use synthetic local data and are not certified CEFR evaluations.
