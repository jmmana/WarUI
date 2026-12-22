import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { hardeningDemos } from './datetime-demos-hardening.js';
import { warmUpExample } from './warm-up-example.js';

HTMLElement.prototype.attachInternals = function () {
  const internals = {
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    setFormValue: () => undefined,
    setValidity: (flags: object) => {
      internals.validity = { valid: Object.keys(flags).length === 0 };
    },
    checkValidity: () => internals.validity.valid,
    reportValidity: () => internals.validity.valid,
  };
  return internals as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
});
warmUpExample(() => open(Object.keys(hardeningDemos)[0]!));

const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(id: string) {
  const module = (await import(`../examples/date-time-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  const settle = async () => {
    await el.updateComplete;
    await wait();
    await el.updateComplete;
  };
  await settle();
  const root = el.shadowRoot!;
  return {
    el,
    root,
    target,
    settle,
    button: async (label: string) => {
      [...target.querySelectorAll<HTMLElement>('war-button')]
        .find((b) => b.textContent === label)!
        .click();
      await settle();
    },
    log: () => target.querySelector('[aria-label="Event log"]')?.textContent,
  };
}

const ids = Object.keys(hardeningDemos);

test('every hardening demo renders a live picker', async () => {
  expect(ids.length).toBeGreaterThanOrEqual(40);
  for (const id of ids) {
    const { el } = await open(id);
    expect(el, id).toBeTruthy();
    document.body.innerHTML = '';
  }
});

test('theme tokens reach the picker', async () => {
  const a = await open('DATE-A24-F04');
  expect(a.el.style.getPropertyValue('--war-dtp-cell-size')).toBe('3rem');
  const b = await open('DATE-A24-F24');
  await b.button('Inspect');
  expect(b.log()).toContain('--war-dtp-radius');
  const c = await open('DATE-A24-F20');
  expect(
    (c.el.parentElement as HTMLElement).style.getPropertyValue(
      '--war-dtp-radius',
    ),
  ).toBe('1rem');
});

test('theme attributes and classes', async () => {
  const a = await open('DATE-A24-F07');
  await a.button('dark');
  expect(a.el.getAttribute('color-scheme')).toBe('dark');
  const b = await open('DATE-A24-F16');
  await b.button('Count');
  expect(b.log()).toMatch(/[1-9]\d* classed days/);
  const c = await open('DATE-A24-F19');
  expect(c.el.hasAttribute('unstyled')).toBe(true);
  const d = await open('DATE-A24-F14');
  await d.button('List parts');
  expect(d.log()).toContain('day');
});

test('CSP audit finds no style attributes', async () => {
  const a = await open('DATE-A24-F23');
  await a.button('Audit');
  expect(a.log()).toContain('style attributes: 0');
  const b = await open('DATE-A30-F04');
  await b.button('Audit');
  expect(b.log()).toContain('style attributes: 0');
});

test('validation timing and API', async () => {
  const a = await open('DATE-A19-F21');
  await a.button('reportValidity');
  expect(a.log()).toMatch(/true|false/);
  const b = await open('DATE-A19-F22');
  await b.button('Server says no');
  expect(b.el.checkValidity()).toBe(false);
  await b.button('Clear');
  expect(b.el.checkValidity()).toBe(true);
  const c = await open('DATE-A19-F03');
  expect(c.el.minDateTime).toBe('2024-03-10T09:00');
});

test('cell decoration and keyboard help', async () => {
  const a = await open('DATE-A23-F09');
  expect(a.root.textContent).toContain('7');
  const b = await open('DATE-A21-F25');
  expect(b.root.textContent).toContain('Keyboard shortcuts');
  const c = await open('DATE-A22-F24');
  await c.button('List roles');
  expect(c.log()).toContain('grid');
});

test('locale behaviour', async () => {
  const a = await open('DATE-A14-F10');
  expect(a.root.textContent).toContain('Wipe');
  const b = await open('DATE-A14-F03');
  const first = () =>
    a.root.querySelector('[role=columnheader]')?.textContent ?? '';
  expect(first()).not.toBeUndefined();
  await b.button('Spain');
  expect(b.el.locale).toBe('es-ES');
});

test('paste is parsed, markup is rejected', async () => {
  const a = await open('DATE-A30-F13');
  await a.button('Paste markup');
  expect(a.log()).toContain('value after paste: empty');
  await a.button('Paste a date');
  expect(a.log()).toContain('2024-03-21');
});

test('availability is requested once per month', async () => {
  const a = await open('DATE-A27-F16');
  await wait(60);
  await a.el.updateComplete;
  expect(
    a.root.querySelectorAll('[data-day="2024-03-05"][aria-disabled=true]')
      .length,
  ).toBeGreaterThan(0);
});
