import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/property-grid/PROP-A01-*.ts',
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

const defaults = (example: Example) =>
  Object.fromEntries(
    example.controls.map((control) => [control.name, control.default]),
  );

describe('war-property-grid data binding examples', () => {
  it.each(Object.values(modules).map((m) => [m.default.featureId, m.default]))(
    '%s renders a grid with rows',
    async (_, example) => {
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, defaults(example));
      const grid = target.querySelector('war-property-grid')!;
      await grid.updateComplete;
      await expect
        .poll(() => grid.shadowRoot!.querySelectorAll('[data-row]').length)
        .toBeGreaterThan(0);
    },
  );
});
