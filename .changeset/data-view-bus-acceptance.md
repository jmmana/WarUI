---
'@warlockcode/warui': minor
---

`war-data-view` event bus (DATA-A12 F17-F20):

- commands are checked against their topic (`view:error` and `war-bus-error` for one that does not fit), new `cmd:reveal` and `cmd:select`, a repeated filter or selection does nothing, and the view drops its subscriptions when it leaves the page;
- new `bus.busChannel` and `bus.keepFocus`; `quickFilter.fields` takes several fields and `highlightMatches` marks the matches;
- `view:aggregates` carries `partial`, `total` and `filterOrigin`; `view:activeItem` carries `position`, `total`, `hasNext`, `hasPrevious`, follows the focused row and, with `deepLink`, names the item in the address.

Changed since 2.0.0:

- `view:resultCount`, `view:dataChanged` and `view:aggregates` count every filtered row, not only the current page. The old page counts are not possible.
- In aggregates, rows without a value are the group `null` (not the text "null" or "undefined"), and `min`/`max` of a group with no numbers is `null`.
- A command that does not fit its topic is refused: for example `cmd:setFilter` needs a `value`.
