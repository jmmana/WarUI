---
'@warlockcode/warui': minor
---

Video player: add a development overlay in `components/video-player/debug-overlay`
(`toggleDebugOverlay()`, `debugOverlay`, `getDebugResources()`). It shows state,
render rate, cleanups, loaded modules, profiles and timings. It is not part of
the player or of the package entry.
