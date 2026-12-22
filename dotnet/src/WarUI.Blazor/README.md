# WarUI.Blazor

WarUI's Razor class library for .NET 10. The initial scaffold exposes
`WarVersion`, a component that displays the library version.

Run `pnpm run generate` at the repository root to regenerate Razor wrappers
from the Custom Elements Manifest. Run `pnpm run generate:blazor-assets` to
refresh the RCL's browser bundle and its third-party license notices.
Those files are not committed: CI and the release build them. To run a sample
from a fresh clone, generate them first.

`dotnet pack` fails when they are missing, and `node scripts/check-packages.mjs`
checks the package before it is published and again after, downloaded from the
stores.

Form wrappers support `@bind-Value` and notify the `EditContext` when the
underlying component changes. They render validation messages when given
the binding expression inside an `EditForm`.
