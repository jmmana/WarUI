---
'@warlockcode/warui': minor
---

`war-data-view` restoring a view (DATA-A12 F09, F12, F13, F15):

- URL: `urlSync.format: 'params'` writes readable parameters; `urlSync.debounceMs` groups quick changes in one history entry; back and forward announce "View updated" and can return to the first view;
- store adapter: `persistence.loadTimeoutMs`, writes go one at a time, a waiting save is made when the view leaves the page, `block` shows the loading skeleton, and state saved under another key is refused;
- scroll: the next rows stand in for a deleted anchor, the row is put back where it was drawn, and `war-state-restored` names selected `missingKeys`;
- deep links: the revealed item is outlined and announced, a collapsed group is opened, `deepLink.highlightMs`, and `war-item-not-found` for a filtered item carries `clearFilters()`.

Changed since 2.0.0:

- A store that loads late no longer overwrites what the user changed meanwhile; `persistence.overwriteOnLoad: true` keeps the old way.
- With `historyMode: 'push'`, changes closer than 500 ms share one history entry.
- `popstate` to an address without state returns the view to how it started.
- A stored state now records its key.
