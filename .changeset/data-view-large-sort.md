---
'@warlockcode/warui': patch
---

War data view: sorting a list of 50,000 rows or more in the browser is done in short turns, so the page keeps drawing and taking input. The previous order stays until the new one is ready and the list is `aria-busy` meanwhile.
