import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { timeDemos1 } from './time-demos-1.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

// Loaded with the file: loading them inside a test ran out of its time on a busy machine.
const modules = import.meta.glob<{ default: Example }>(
  '../examples/time-picker/TIME-*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(id: string) {
  const mod = modules[`../examples/time-picker/${id}.ts`]!;
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}

test('every time picker example mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos1)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('time examples show and emit what they describe', async () => {
  const { el: seeded } = await open('TIME-A01-F01');
  expect(String(seeded.getValue())).toContain('10:30');
  const { el: empty } = await open('TIME-A01-F03');
  expect(empty.getValue() ?? null).toBeNull();
  const { el: native } = await open('TIME-A01-F04');
  expect(native.getValue()).toBeInstanceOf(Date);
  const { el: off } = await open('TIME-A02-F13');
  expect(off.disabled).toBe(true);
  const { el: h12 } = await open('TIME-A02-F03');
  expect(h12.getInputText().toLowerCase()).toMatch(/am|pm/);
});
