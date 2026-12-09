---
'@warlockcode/warui': minor
---

Blazor integration for ten components. `war-file-uploader` and `war-lightbox`/`war-tour` report `war-change` and `war-open-change`; setting `open` to false now ends a tour; list and range values bind as JSON. Fix: `@bind-Open` did not compile in Blazor (`OpenChanged` is now `EventCallback<bool?>`). NumericTextBox and CurrencyInput `ValueChanged` is now `EventCallback<JsonElement?>`, matching `Value`.
