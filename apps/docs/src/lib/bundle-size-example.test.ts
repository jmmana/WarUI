import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  [
    '../examples/list-box/LIST-A10-F11.ts',
    '../examples/alert-dialog/ALERT-A07-F10.ts',
    '../examples/sparkline/SPAR-A08-F12.ts',
  ],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

it('shows a report and really loads the component on demand', async () => {
  for (const { default: example } of Object.values(modules)) {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, {});
    expect(
      target.querySelector('[data-bundle-report]')?.textContent,
    ).toBeTruthy();
    target.querySelector('button')!.click();
    await expect
      .poll(() => target.querySelector('output')?.textContent)
      .toMatch(/Loaded and registered|Could not load/);
    expect(target.querySelector('output')?.textContent).toContain(
      'Loaded and registered',
    );
  }
});
