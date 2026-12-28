import { afterEach, expect, it } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { timeRowDemos } from './datetime-demos-time-rows.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

const modules = import.meta.glob<{ default: Example }>('../examples/date-time-picker/DATE-A06-F*.ts', { eager: true });

afterEach(() => document.body.replaceChildren());

it.each(Object.keys(timeRowDemos))('mounts the live example of %s', async (id) => {
  const target = document.createElement('div');
  document.body.append(target);
  await modules[`../examples/date-time-picker/${id}.ts`]!.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  expect(el.mode).toBe('time');
  expect(el.shadowRoot).not.toBeNull();
});
