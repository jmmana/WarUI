---
'@warlockcode/warui': minor
'@warlockcode/warui-themes': minor
---

`war-markdown-editor` theming: `--war-md-*` tokens, `theme`, `variant`, `density`, `preview-theme`, `code-theme`, `getPreviewCSS()`, parts for every region, `enable-github-alerts` and `previewRenderers`. Without the new attributes the editor looks as before, except that the focused editor now has an outline; `theme="auto"` is opt-in.

The theming code, `--war-md-*` tokens included, loads only when one of its options is set (`variant="default"` turns the tokens on and keeps the look), inside a `war-ui-config`, or on the first `getPreviewCSS()` call, which returns an empty string until `updateComplete`.
