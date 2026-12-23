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

Add `<WarElementValidator />` inside an `EditForm` to also get the element's own
validity (required, custom and async checks) as messages of the `EditContext`,
and the field CSS classes (`valid`, `invalid`, `modified`) on the element:

```razor
<EditForm Model="model" OnValidSubmit="Save">
    <WarElementValidator />
    <WarMultiSelect @bind-Value="model.Regions" ValueExpression="() => model.Regions" Required="true" />
    <button type="submit">Save</button>
</EditForm>
```

Messages show after a submit or a change of the field. A submit made while a
control is still checking is blocked with `PendingMessage`. A disabled control
adds no message. Server prerendering and static rendering add none either: the
element only exists in the browser. Without the component nothing changes.
