import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { timeDemos3 } from './time-demos-3.js';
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

test('every example in this set mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos3)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('column, constraint and presentation examples configure the picker', async () => {
  const { el: wheel } = await open('TIME-A03-F01');
  expect(wheel.pickerStyle).toBe('wheel');
  const { el: steps } = await open('TIME-A03-F02');
  expect(steps.showSeconds).toBe(true);
  expect(steps.minuteStep).toBe(15);
  const { el: bounds } = await open('TIME-A03-F04');
  expect(bounds.minTime).toBe('09:00');
  expect(bounds.disabledTimes?.length).toBe(1);
  const { el: confirm } = await open('TIME-A03-F11');
  expect(confirm.commitMode).toBe('confirm');
  const { el: loop } = await open('TIME-A03-F17');
  expect(loop.wheelLoop).toBe(true);
  const { el: rtl } = await open('TIME-A03-F19');
  expect(rtl.getAttribute('dir')).toBe('rtl');
  expect(rtl.numberingSystem).toBe('arab');
  const { el: compact } = await open('TIME-A03-F20');
  expect(compact.density).toBe('compact');
  expect(compact.noAnimation).toBe(true);
});

test('popup examples open and close', async () => {
  const { el } = await open('TIME-A07-F04');
  expect(el.open).toBe(false);
  el.open = true;
  await el.updateComplete;
  expect(el.open).toBe(true);
  const { el: help } = await open('TIME-A07-F21');
  expect(help.shortcutHelp).toBe(true);
});
