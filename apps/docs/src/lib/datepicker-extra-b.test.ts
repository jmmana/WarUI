import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { extraDemosB } from './datepicker-demos-extra-b.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

HTMLElement.prototype.attachInternals = function () {
  return {
    setFormValue: () => undefined,
    setValidity: () => undefined,
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    checkValidity: () => true,
    reportValidity: () => true,
  } as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(id: string) {
  const mod = (await import(`../examples/date-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}

test('every example in this set mounts the picker', async () => {
  for (const id of Object.keys(extraDemosB)) {
    const { el, target } = await open(id);
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('direction, motion and popup examples configure the picker', async () => {
  expect((await open('DATE-A14-F01')).el.getAttribute('dir')).toBe('rtl');
  expect((await open('DATE-A14-F12')).el.numberingSystem).toBe('arab');
  expect((await open('DATE-A14-F20')).el.uiLocale).toBe('ar');
  expect((await open('DATE-A16-F10')).el.modalPopup).toBe(true);
  expect((await open('DATE-A16-F18')).el.popupAnimation).toBe('slide');
  expect((await open('DATE-A03-F25')).el.mobileBreakpoint).toBe(640);
  const { el } = await open('DATE-A21-F07');
  expect(el.presets).toEqual(['today', 'tomorrow']);
});
