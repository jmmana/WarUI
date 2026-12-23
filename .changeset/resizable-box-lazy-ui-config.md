---
'@warlockcode/warui': patch
---

war-resizable-box: importing it alone no longer registers `<war-ui-config>`. The element is defined when a box is inside one (or with `resizable-box/full`), and an `i18n` assigned before that is applied.
