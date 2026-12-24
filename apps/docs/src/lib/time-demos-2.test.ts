import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { timeDemos2 } from './time-demos-2.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(id: string) {
  const mod = (await import(`../examples/time-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}

test('every time picker example mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos2)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('constraints and popup examples behave as described', async () => {
  const { el: required } = await open('TIME-A05-F11');
  expect(required.required).toBe(true);
  const { el: lunch } = await open('TIME-A05-F08');
  expect(lunch.disabledTimes?.length).toBe(1);
  const { el: popup } = await open('TIME-A10-F08');
  expect(popup.open).toBe(false);
  popup.open = true;
  await popup.updateComplete;
  expect(popup.open).toBe(true);
});
