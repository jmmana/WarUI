# WarUI.Blazor

WarUI's Razor class library for .NET 10. The initial scaffold exposes
`WarVersion`, a component that displays the library version.

Run `pnpm run generate` at the repository root to regenerate Razor wrappers
from the Custom Elements Manifest. Run `pnpm run generate:blazor-assets` to
refresh the RCL's browser bundle and its third-party license notices.
The generated assets are committed so .NET CI can build the RCL without
installing Node dependencies.

The committed `wwwroot/warui.mjs` can lag behind the components (it did not
include `war-grid`). Regenerate it with `pnpm run generate:blazor-assets`
whenever a component is added or its element changes, and before every
release. The package workflow regenerates it and fails the pack when the
bundle lacks `war-grid`.

Form wrappers support `@bind-Value` and notify the `EditContext` when the
underlying component changes. They render validation messages when given
the binding expression inside an `EditForm`.
