# Testing WarUI elements in your app

WarUI elements render their native control inside a shadow root. The host
(`<war-button>`, `<war-text-box>`) is not a button or textbox, so Testing
Library queries such as `getByRole('button')` do not see it under jsdom.

## Playwright (recommended for critical flows)

Playwright's role locators reach native controls inside open shadow roots.
This form example uses WarUI's current development branch. Check that your
installed version exports the components before copying the imports.

```html
<form aria-label="Settings">
  <war-text-box name="email" label="Email"></war-text-box>
  <war-switch name="alerts" aria-label="Email alerts" value="yes">Email alerts</war-switch>
  <war-button type="submit">Save</war-button>
  <p role="status" id="save-result"></p>
</form>
<script type="module">
  import '@warlockcode/warui/components/button/war-button';
  import '@warlockcode/warui/components/switch/war-switch';
  import '@warlockcode/warui/components/text-box/war-text-box';

  document.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    document.querySelector('#save-result').textContent = JSON.stringify(values);
  });
</script>
```

Serve the fixture through your app's bundler. After navigating to it with
Playwright, exercise both the control's accessible state and the submitted data:

```ts
await page.getByRole('textbox', { name: 'Email' }).fill('reader@example.test');
const alerts = page.getByRole('switch', { name: 'Email alerts' });
await expect(alerts).not.toBeChecked();
await alerts.press('Space');
await expect(alerts).toBeChecked();
await page.getByRole('button', { name: 'Save' }).click();
await expect(page.locator('#save-result')).toHaveText(
  JSON.stringify({ email: 'reader@example.test', alerts: 'yes' }),
);
```

The checked state covers keyboard interaction. The result covers form
association, including the values that the two controls contribute to
`FormData`.

A modal is found by its role and heading. With this markup, and
`@warlockcode/warui/components/modal/war-modal` imported:

```html
<war-button id="remove">Delete</war-button>
<war-modal heading="Delete file">This cannot be undone.</war-modal>
<script type="module">
  document.querySelector('#remove').addEventListener('click', () => {
    document.querySelector('war-modal').open = true;
  });
</script>
```

```ts
await page.getByRole('button', { name: 'Delete' }).click();
const dialog = page.getByRole('dialog', { name: 'Delete file' });
await expect(dialog).toBeVisible();
await page.keyboard.press('Escape');
await expect(dialog).toBeHidden();
```

## Testing Library in jsdom

jsdom builds shadow roots, so use
[`shadow-dom-testing-library`](https://github.com/KonnorRogers/shadow-dom-testing-library):
its `getByShadowRole` and `getByShadowLabelText` queries reach the native
control inside a WarUI element.

```bash
npm install --save-dev jsdom shadow-dom-testing-library @testing-library/dom
```

```ts
// @vitest-environment jsdom
import { fireEvent } from '@testing-library/dom';
import { screen } from 'shadow-dom-testing-library';
import { afterEach, expect, it, vi } from 'vitest';
import '@warlockcode/warui/components/button/war-button';
import '@warlockcode/warui/components/modal/war-modal';
import '@warlockcode/warui/components/switch/war-switch';
import '@warlockcode/warui/components/text-box/war-text-box';

async function mount(markup: string): Promise<Element> {
  document.body.innerHTML = markup;
  const host = document.body.firstElementChild!;
  await (host as Element & { updateComplete: Promise<boolean> }).updateComplete;
  return host;
}
afterEach(() => document.body.replaceChildren());

it('clicks a button', async () => {
  const host = await mount('<war-button>Save</war-button>');
  const onClick = vi.fn();
  host.addEventListener('click', onClick);
  fireEvent.click(screen.getByShadowRole('button', { name: 'Save' }));
  expect(onClick).toHaveBeenCalledTimes(1);
});

it('turns a switch on', async () => {
  const host = await mount('<war-switch aria-label="Email alerts">Email alerts</war-switch>');
  const alerts = screen.getByShadowRole('switch', { name: 'Email alerts' });
  fireEvent.click(alerts);
  await vi.waitFor(() => expect(alerts.getAttribute('aria-checked')).toBe('true'));
  expect((host as Element & { checked: boolean }).checked).toBe(true);
});

it('types in a text box', async () => {
  const host = await mount('<war-text-box label="Email"></war-text-box>');
  const email = screen.getByShadowLabelText('Email') as HTMLInputElement;
  fireEvent.input(email, { target: { value: 'reader@example.test' } });
  expect((host as Element & { value: string }).value).toBe('reader@example.test');
});

it('closes an open modal', async () => {
  const host = await mount('<war-modal open heading="Delete file">This cannot be undone.</war-modal>');
  expect(screen.getByShadowRole('dialog', { name: 'Delete file' })).toBeTruthy();
  fireEvent.click(screen.getByShadowRole('button', { name: 'Close' }));
  await vi.waitFor(() => expect((host as Element & { open: boolean }).open).toBe(false));
});
```

Some features load on demand, so assert their effects with `vi.waitFor`.

jsdom's `ElementInternals` has no `setFormValue`, `setValidity`,
`checkValidity`, `reportValidity` or custom states. WarUI skips those calls
there, so elements render without errors, but **form values, form validity and
`:state()` do not work under jsdom**. Check them with Playwright. This needs a
version that includes the guards; the published `1.2.0` package does not.

`war-autocomplete` needs its full entry, `@warlockcode/warui/autocomplete`,
before you call `checkValidity()` or `reportValidity()`, in any environment.

Without `shadow-dom-testing-library`, `findInnerControl(host)` from
`@warlockcode/warui/testing` returns the native control of one element. That
subpath is also absent from `1.2.0`.

## React

The wrappers of `@warlockcode/warui-react` render the same elements, so the
queries above apply. Each wrapper registers its element, and React props reach
it in a layout effect, but the element draws itself asynchronously: wait for the
first query. Components load optional parts on demand, and under jsdom a first
`WarButton` click can arrive before the part that calls `onClick` and be lost:
import `@warlockcode/warui/components/button/full` in the test.

```tsx
// @vitest-environment jsdom
import '@warlockcode/warui/components/button/full';
import { WarButton, WarTextBox } from '@warlockcode/warui-react';
import { fireEvent, render } from '@testing-library/react';
import { screen } from 'shadow-dom-testing-library';
import { expect, it, vi } from 'vitest';

it('saves the email', async () => {
  const onClick = vi.fn();
  const onInput = vi.fn();
  render(
    <>
      <WarTextBox label="Email" onInput={onInput} />
      <WarButton onClick={onClick}>Save</WarButton>
    </>,
  );
  const save = await vi.waitFor(() =>
    screen.getByShadowRole('button', { name: 'Save' }),
  );
  fireEvent.input(screen.getByShadowLabelText('Email'), {
    target: { value: 'reader@example.test' },
  });
  fireEvent.click(save);
  expect(onInput).toHaveBeenCalled();
  expect(onClick).toHaveBeenCalledTimes(1);
});
```

In Playwright nothing is React specific: use the role and label locators shown
above against the running app.

## Triggers and `asChild`

Radix-style `asChild` needs the trigger to be a native element. WarUI hosts are
custom elements, so wrap instead: put the WarUI element inside the trigger, or
give a WarUI trigger the `onClick` handler and the `aria-*` attributes the
library documents for that component. Do not clone props onto the host
expecting role semantics.

## Accessible names

`WarCard` accepts `label` and `label-visible` to render a visible label, and the
host is form associated so a native `<label for>` can target it.
