---
"@warlockcode/warui": patch
---

War data view: with `paging.prefetch` the pages ahead are now requested as the list is scrolled, not only when `prefetch()` is called; it pauses in a hidden tab and with Save-Data, and a failed page is not prefetched again. `virtualization.overscanStrategy: 'directional'` now draws more rows ahead of the scroll than behind it.
