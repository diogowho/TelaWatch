# TelaWatch

A cross-platform (iOS & Android) mobile app built with **Expo / React Native** to track the movies and TV shows you've watched/currently watching, and to locate nearby cinemas. Movie/show metadata is pulled from external APIs (IMDb and others).

---

## Tech stack & versions

| Tool         | Version              |
| ------------ | -------------------- |
| Node.js      | v26.12.1             |
| npm          | 11.20.0              |
| Expo SDK     | 58 (`expo ~58.0.22`) |
| React Native | 0.88.1               |
| React        | 19.3.0               |
| TypeScript   | ~6.0.3               |

## External libraries

| Library | Purpose | Docs | License |
| ------- | ------- | ---- | ------- |
| TODO    | TODO    | TODO | TODO    |

---

## Setup (macOS)

### Prerequisites

1. **Node.js v26 (LTS)**
2. **Xcode** (latest, from the Mac App Store). Required for the iOS Simulator and native builds

### Install & run

```bash
npx git clone https://github.com/diogowho/TelaWatch.git
cd telawatch
npm install

# 2. Start the dev server
npx expo start
```

3. Open **Device Hub**, and select an **iOS Simulator**.
4. The app builds and launches in the **iOS Simulator** via Expo Go / the development build.

Useful scripts:

```bash
npm run ios      # expo start --ios
npm run android  # expo start --android
```

> Android development additionally requires Android Studio + an emulator; iOS development requires Xcode + the iOS Simulator (macOS only).

---

## Design direction

- Styled with **NativeWind** (Tailwind CSS for React Native), but the UI **must feel native to the platform**:
  - **iOS** — close to Apple's _Liquid Glass_ (translucency, blur, depth) using `expo-glass-effect` and SF Symbols via `expo-symbols`.
  - **Android** — native _Material Design_ (Material You dynamic color, ripples, elevation) using Material Symbols.
- Light/dark mode follows the system (`userInterfaceStyle: "automatic"`).

---

## Roadmap

- [ ] Use Expo UI to ensure a native feel for both platforms.
- [ ] Connect to an external movie/TV API (IMDb / TMDB) for search & metadata.
- [ ] Watchlist feature: add/remove watched movies & TV shows, local persistence.
- [ ] Nearby cinemas: geolocation + cinema data, map view.
- [ ] Platform-adaptive UI (Liquid Glass on iOS, Material You on Android).
- [ ] Well-organized folder structure (feature-based) as the app grows.
- [ ] CI/CD: automated tests (at minimum), plus APK/IPA build pipelines.
- [ ] Final project report written in **LaTeX**, stored in this repo (e.g. `docs/report/`).
