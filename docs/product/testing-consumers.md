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

### Run the same test in an existing Chromium session

To run the check on a separate Chromium machine, connect with
`chromium.connectOverCDP(process.env.TEST_BROWSER_CDP)`, create a fresh context,
and run the same test with that context's page. The remote browser needs to
reach the fixture. For an offline fixture, use Playwright routing to fulfill
both the HTML and the compiled script. Close the test context when the run
finishes. The example was also verified in a dedicated
[Cloudbrowser virtual browser](https://cloudbrowser.tv/virtual-browser).

## Testing Library in jsdom

In a workspace that exports `@warlockcode/warui/testing`, use
`findInnerControl` to reach the control. That subpath is available on the
development branch, and it is absent from the published `1.2.0` package.

```ts
import { fireEvent } from '@testing-library/dom';
import { findInnerControl } from '@warlockcode/warui/testing';

const host = container.querySelector('war-button')!;
await (host as HTMLElement & { updateComplete: Promise<boolean> })
  .updateComplete;
const button = findInnerControl(host) as HTMLButtonElement;
fireEvent.click(button);
expect(onClick).toHaveBeenCalledTimes(1);
```

Render a WarButton with the `onClick` callback before running this check. Query
the host by tag or by a test ID. Use Playwright for the WarTextBox and native
form submission checks. jsdom 27's partial `ElementInternals` implementation
has no `setFormValue`. WarSwitch can render there because it guards that call,
while a WarTextBox update can reject.

## Triggers and `asChild`

Radix-style `asChild` needs the trigger to be a native element. WarUI hosts are
custom elements, so wrap instead: put the WarUI element inside the trigger, or
give a WarUI trigger the `onClick` handler and the `aria-*` attributes the
library documents for that component. Do not clone props onto the host
expecting role semantics.

## Accessible names

`WarCard` accepts `label` and `label-visible` to render a visible label, and the
host is form associated so a native `<label for>` can target it.
