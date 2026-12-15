---
'@warlockcode/warui': major
---

`war-autocomplete` optional members load on demand and are now async. Use `await el.<member>()`:

- `getRecent()`, `removeRecent()`, `addRecent()`, `setRecent()`, `exportRecent()`, `importRecent()`, `clearRecent()`, `pinRecent()`, `setConsent()` now return a Promise.
- `setTokens()`, `getThemeTokens()`, `setTheme()`, `exportTokens()`, `importTokens()` now return a Promise.
- `getMachineState()`, `canSend()`, `send()`, `getDebugTimeline()`, `getKeyboardMap()`, `getEmptyPanelSummary()`, `announceEmptyPanel()`, `getEventLog()`, `getMetricsSnapshot()`, `getFilterCacheStats()`, `getPortalContext()`, `securityReport()` now return a Promise.
- The `pluginErrors` getter is now `await el.getPluginErrors()`.
