import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

afterEach(() => {
  document.body.innerHTML = '';
});

const modules = import.meta.glob<{ default: Example }>(
  '../examples/date-range-picker/*.ts',
);
const open = async (id: string) => {
  const mod = await modules[`../examples/date-range-picker/${id}.ts`]!();
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return el;
};

test('popup options render the arrow and keep the panel mounted', async () => {
  const arrow = await open('DATE-A11-F13');
  arrow.show();
  await arrow.updateComplete;
  expect(arrow.shadowRoot!.querySelector('[part=arrow]')).not.toBeNull();
  const keep = await open('DATE-A11-F26');
  keep.show();
  await keep.updateComplete;
  keep.hide();
  await keep.updateComplete;
  expect(keep.shadowRoot!.querySelector('[part=popup] .panel')).not.toBeNull();
});
