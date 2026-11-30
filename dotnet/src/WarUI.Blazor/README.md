# WarUI.Blazor

WarUI's Razor class library for .NET 10. The initial scaffold exposes
`WarVersion`, a component that displays the library version.

Run `pnpm run generate` at the repository root to regenerate Razor wrappers
from the Custom Elements Manifest. Run `pnpm run generate:blazor-assets` to
refresh the RCL's browser bundle and its third-party license notices.
The generated assets are committed so .NET CI can build the RCL without
installing Node dependencies.

Form wrappers support `@bind-Value` and notify the `EditContext` when the
underlying component changes. They render validation messages when given
the binding expression inside an `EditForm`.
