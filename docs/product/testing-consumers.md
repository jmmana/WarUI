# Testing WarUI elements in your app

WarUI elements render their native control inside a shadow root. The host
(`<war-button>`, `<war-text-box>`) is not a button or textbox, so Testing
Library queries such as `getByRole('button')` do not see it under jsdom.

## Playwright (recommended for critical flows)

Playwright locators pierce open shadow roots:

```ts
await page.getByRole('button', { name: 'Save' }).click();
await page.getByLabel('Email').fill('a@b.c'); // war-text-box with label="Email"
await expect(page.getByRole('switch')).toBeChecked();
```

## Testing Library in jsdom

Use `findInnerControl` from `@warlockcode/warui/testing` to reach the control:

```ts
import { findInnerControl } from '@warlockcode/warui/testing';

const host = container.querySelector('war-text-box')!;
await (host as HTMLElement & { updateComplete: Promise<boolean> })
  .updateComplete;
const input = findInnerControl(host) as HTMLInputElement;
await userEvent.type(input, 'hello');
expect(onValueChange).toHaveBeenLastCalledWith('hello');
```

Query the host by tag, `data-testid` or its `label` property rather than by
role. Drive values through `onValueChange(value)` on the React wrappers of
`WarTextBox` and `WarTextArea`. `war-switch` renders under jsdom, where
`ElementInternals.setFormValue` is missing; form submission is not exercised.

## Triggers and `asChild`

Radix-style `asChild` needs the trigger to be a native element. WarUI hosts are
custom elements, so wrap instead: put the WarUI element inside the trigger, or
give a WarUI trigger the `onClick` handler and the `aria-*` attributes the
library documents for that component. Do not clone props onto the host
expecting role semantics.

## Accessible names

`WarCard` accepts `label` and `label-visible` to render a visible label, and the
host is form associated so a native `<label for>` can target it.
