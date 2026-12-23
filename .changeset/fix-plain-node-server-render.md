---
'@warlockcode/warui': patch
---

Server rendering in plain Node, without a DOM stand-in, no longer throws for alert, audio-player, backdrop, button-group, checkbox, collapse, color-picker, data-view, divider, file-uploader, org-chart, spinner, toggle-button, tree-grid and word-cloud. The color picker now sets its dynamic styles through a property, because server rendering cannot bind text inside a style element.
