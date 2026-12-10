import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { extraDemosA } from './datepicker-demos-extra-a.js';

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
  for (const id of Object.keys(extraDemosA)) {
    const { el, target } = await open(id);
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('time and view examples configure the picker', async () => {
  expect((await open('DATE-A07-F11')).el.pickerStyle).toBe('wheel');
  expect((await open('DATE-A07-F21')).el.commitMode).toBe('confirm');
  expect((await open('DATE-A07-F24')).el.timeZone).toBe('America/New_York');
  expect((await open('DATE-A04-F06')).el.mode).toBe('quarter');
  expect((await open('DATE-A04-F19')).el.numberOfMonths).toBe(2);
  expect((await open('DATE-A10-F24')).el.density).toBe('compact');
  expect((await open('DATE-A11-F20')).el.showWeekNumbers).toBe(true);
  expect((await open('DATE-A07-F23')).el.getAttribute('dir')).toBe('rtl');
});

test('hooks wrap the value and describe cells', async () => {
  const { el } = await open('DATE-A05-F23');
  expect(el.serializeValue?.('2024-03-15')).toEqual({ day: '2024-03-15' });
  expect(el.parseValue?.({ day: '2024-03-15' })).toBe('2024-03-15');
  const { el: cells } = await open('DATE-A10-F23');
  expect(cells.getCellDescription).toBeTypeOf('function');
});
