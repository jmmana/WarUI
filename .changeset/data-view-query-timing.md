---
'@warlockcode/warui': patch
---

`war-data-view`: with a server-side filter, the request no longer waits for the local filter code to download, and it is not sent a second time when that code arrives.
