---
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
'@warlockcode/warui-blazor': patch
---

WarMonthYearPicker: the value bindings now receive what the user picks. Angular forms (`formControl`, `ngModel`), Vue `v-model` and Blazor `@bind-Value` get the value object of a picked month, quarter or other single period, and `null` when it is cleared. The Vue wrapper keeps its `value` prop.
