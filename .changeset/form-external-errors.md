---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

war-form adds `setExternalErrors()`, `clearExternalErrors()` and `externalErrorClearOn`; the
errors a submit handler returns take a severity and go to the form for an unknown path.
