import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { timeDemos4 } from './time-demos-4.js';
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
  for (const id of Object.keys(timeDemos4)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('locale, hooks and style examples configure the picker', async () => {
  const { el: lenient } = await open('TIME-A02-F15');
  expect(lenient.lenient).toBe(true);
  const { el: hook } = await open('TIME-A02-F21');
  expect(typeof hook.formatValue).toBe('function');
  const { el: rtl } = await open('TIME-A08-F02');
  expect(rtl.getAttribute('dir')).toBe('rtl');
  const { el: arab } = await open('TIME-A08-F08');
  expect(arab.numberingSystem).toBe('arab');
  const { el: es } = await open('TIME-A08-F19');
  expect(es.uiLocale).toBe('es');
  const { el: classes } = await open('TIME-A09-F09');
  expect(classes.shadowRoot?.querySelector('.my-time-base')).not.toBeNull();
});

test('popup examples open and close from code', async () => {
  const { el } = await open('TIME-A10-F09');
  el.show();
  await el.updateComplete;
  expect(el.open).toBe(true);
  el.hide();
  await el.updateComplete;
  expect(el.open).toBe(false);
  const { el: scroll } = await open('TIME-A10-F14');
  expect(scroll.scrollPolicy).toBe('reposition');
  const { el: modal } = await open('TIME-A10-F16');
  expect(modal.modalPopup).toBe(true);
});

test('form examples submit under their name and clear', async () => {
  const { el, target } = await open('TIME-A11-F01');
  expect(el.name).toBe('start');
  expect(target.querySelector('form')).not.toBeNull();
  const { el: clear } = await open('TIME-A11-F19');
  expect(clear.clearable).toBe(true);
  expect(clear.emptySubmit).toBe('empty');
});
