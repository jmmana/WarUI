# @warlockcode/warui

Lit web components for WarUI. This scaffold exports the package version.

## WarButton

Import `@warlockcode/warui` to register `<war-button>`. Import the theme
tokens once in the application. The default action is `type="button"`.
Use `type="submit"` or `type="reset"` to act on the associated form and
`form="id"` to associate a form outside the element's ancestors. Set
`WarButton.development = true` to enable development-only label diagnostics.
Listeners can cancel `war-click` before the native action takes place.
