---
'@warlockcode/warui': patch
---

war-data-view: `exportDataAsync` sorts the rows of the `selection` and `all` scopes in short steps, so a large export no longer holds the page while it sorts. The order of the rows is unchanged.
