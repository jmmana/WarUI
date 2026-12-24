---
'@warlockcode/warui': patch
---

`war-geo-map` wheel zoom and the `war-color-picker` `wheelAdjust` option work in Chromium: the wheel now zooms the map or changes the colour instead of scrolling the page. Chromium ignores wheel listeners on a shadow root, so both listen on the host.
