---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form knows which `war-button` or `war-icon-button` submitted (intent, `context.submitter`, `submit(intent)`), says "Submission cancelled" and gives lost focus back after `abortSubmit()`, and tells `onSubmitAbort` when it leaves the page. An intent no longer stays for the next attempt; `afterSuccess` keeps unsent values, takes a `null` of the answer and leaves a form reset meanwhile alone; a field holding an object is sent whole.
