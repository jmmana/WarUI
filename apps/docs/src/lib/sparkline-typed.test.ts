import { afterEach, expect, it } from 'vitest';
import { f06 } from './sparkline-typed.js';

afterEach(() => document.body.replaceChildren());

async function render(values: Record<string, unknown>) {
  const target = document.body.appendChild(document.createElement('div'));
  await f06.render(target, values);
  return target;
}

it('SPAR-A08-F06 accepts a field on the record type', async () => {
  const target = await render({ record: 'Order', field: 'first' });
  expect(target.querySelector('war-sparkline')?.shadowRoot).toBeTruthy();
  expect(target.querySelector('[data-type-error]')?.textContent).toBe(
    'No type errors.',
  );
  expect(target.querySelector('[data-typed]')?.textContent).toContain(
    'row.total',
  );
});

it('SPAR-A08-F06 reports a field that is not on the record type', async () => {
  const target = await render({
    record: 'Sensor',
    field: 'typo (not on the type)',
  });
  expect(target.querySelector('[data-type-error]')?.textContent).toContain(
    "Property 'celsius_typo' does not exist on type 'Sensor'",
  );
});
