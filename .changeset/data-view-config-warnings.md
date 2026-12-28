---
'@warlockcode/warui': minor
---

`war-data-view` can now check its own configuration. Call `loadDataViewWarnings()` from `@warlockcode/warui/components/data-view/dev-warnings` in development: each problem (a duplicate column field, selection without a key, an invalid `pageSize`, a misspelt property or attribute, `keyFn` with `keyField`, an unknown suppressed code) is reported once, with a stable code and a documentation link, to the console and to `onWarning`. `warningCodes` lists the cause and fix of each code, `suppressWarnings` leaves codes out and `devMode = false` turns the checks off for one list. An application that does not import the module ships none of it.
