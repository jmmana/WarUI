---
'@warlockcode/warui': patch
---

Component styles ship minified: the build strips comments and indentation from the `css` literals of the published files. No rule changes; server-rendered pages differ only in whitespace inside `<style>`.
