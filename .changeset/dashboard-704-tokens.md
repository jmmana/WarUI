---
'@warlockcode/warui': minor
---

`war-dashboard-layout`: more theming tokens (outer padding, title font and
weight, hover border, header, handle and placeholder radius, placeholder
opacity and animation, handle visibility), and the flat, outlined, elevated and
ghost looks as `dashboardChromePresets`. A spacing token changed by page CSS is
applied at once, `getTokens()` lists every token, an invalid drop target shows
stripes and a dotted outline, and on touch screens the grip and resize handle
are 44 px.
