---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form: `formState` says how the last send ended (`submitStatus`, `submitErrorKind`, `submitResult`, `submitError`, `submitSucceeded`, `submitFailed`), with `onSubmitSuccess`, `onSubmitError`, `clearSuccessOnChange` and `preventDefaultOnSubmit`. The handler's context has the `submit` event, `onInvalidSubmit` also gets the values, a field without a name is warned about, and several clicks before the form code arrives send once.
