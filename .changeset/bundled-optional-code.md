---
'@warlockcode/warui': patch
---

Production bundles keep the optional code of `war-autocomplete` and `war-color-picker`: the barrel and `full` entries load every module, `import '@warlockcode/warui/autocomplete'` registers the element, and a `war-autocomplete` imported on its own downloads a feature when a property needs it (an error with Retry shows if the download fails).
