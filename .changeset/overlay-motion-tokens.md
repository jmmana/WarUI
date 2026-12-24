---
'@warlockcode/warui': minor
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

Modal, drawer, popover and tooltip follow the shared motion tokens (`--war-duration-normal`, `--war-easing-enter`, `--war-easing-exit`); without them their durations are the same as before. The zoom of the drawer and popover now starts at 95 %, and the tooltip accepts `animation="slide"` (its animation is still off by default).
