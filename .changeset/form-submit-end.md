---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-vue': minor
'@warlockcode/warui-angular': minor
---

war-form: the rest of the submit lifecycle. A hint says how to send when Enter
does not (`enterSubmitHint`), the error summary has a Retry button, an
`announcer` slot shows what is said, `focusAfterSuccess` chooses the focus
after a save, `touchAllOnSubmit` can be turned off, a skipped send with no
changes is said, and the history takes secrets out of longer texts.

With `enterKeySubmit="lastField"`, the last field is now the last one that is not
a textarea. The history also masks short secrets (under 4 characters): a text
that holds one is masked whole.
