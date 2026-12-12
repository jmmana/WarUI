import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  [
    '../examples/list-box/LIST-A10-F11.ts',
    '../examples/grid-system/GRIDS-A08-F11.ts',
    '../examples/alert-dialog/ALERT-A07-F10.ts',
    '../examples/sparkline/SPAR-A08-F12.ts',
    '../examples/masonry/MSNRY-A08-F12.ts',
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
    expect(target.querySelector('[style]')).toBeNull();
    const select = target.querySelector('select')!;
    if (select.options.length > 1) {
      const original = target.querySelector(
        '[data-bundle-report]',
      )!.textContent;
      select.value = select.options[1]!.value;
      select.dispatchEvent(new Event('change'));
      expect(
        target.querySelector('[data-bundle-report]')!.textContent,
      ).toContain(select.value);
      select.value = '';
      select.dispatchEvent(new Event('change'));
      expect(target.querySelector('[data-bundle-report]')!.textContent).toBe(
        original,
      );
    }
    target.querySelector('button')!.click();
    await expect
      .poll(() => target.querySelector('output')?.textContent, {
        timeout: 15000,
      })
      .toMatch(/Loaded and registered|Could not load/);
    expect(target.querySelector('output')?.textContent).toContain(
      'Loaded and registered',
    );
  }
}, 60000);
