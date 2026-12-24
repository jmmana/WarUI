import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { rangeDemos5 } from './daterange-demos-5.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

HTMLElement.prototype.attachInternals = function () {
  const internals = {
    value: null as unknown,
    validity: { valid: true },
    willValidate: true,
    validationMessage: '',
    setFormValue(value: unknown) {
      internals.value = value;
    },
    setValidity: () => undefined,
    checkValidity: () => true,
    reportValidity: () => true,
  };
  (this as unknown as { fake: typeof internals }).fake = internals;
  return internals as unknown as ElementInternals;
};

afterEach(() => {
  document.body.innerHTML = '';
});

// Loaded with the file: loading them inside a test ran out of its time on a busy machine.
const modules = import.meta.glob<{ default: Example }>(
  '../examples/date-range-picker/DATE-*.ts',
  { eager: true },
);

async function open(id: string) {
  const mod = modules[`../examples/date-range-picker/${id}.ts`]!;
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}

test('every theming, mobile, form and event example mounts as a range picker', async () => {
  for (const id of Object.keys(rangeDemos5)) {
    const { el, target } = await open(id);
    expect(el.selection, id).toBe('range');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('the tokens and variants reach the component', async () => {
  const { el } = await open('DATE-A18-F01');
  expect(el.style.getPropertyValue('--war-dtp-radius')).toBe('50%');
  const { el: unstyled } = await open('DATE-A18-F13');
  expect(unstyled.unstyled).toBe(true);
  const { el: tokens } = await open('DATE-A18-F24');
  expect(Object.keys(tokens.getThemeTokens()).length).toBeGreaterThan(5);
});

test('a range is submitted as one form field', async () => {
  const { el, target } = await open('DATE-A20-F02');
  expect(target.querySelector('form')).not.toBeNull();
  expect(el.getAttribute('name')).toBe('date');
  const sent = (el as unknown as { fake: { value: unknown } }).fake.value;
  expect(String(sent)).toBe('2024-03-11/2024-03-14');
});

test('a fieldset example wraps the picker and the server-error one has the message buttons', async () => {
  const { target } = await open('DATE-A20-F08');
  expect(target.querySelector('fieldset')).not.toBeNull();
  const { target: server } = await open('DATE-A20-F22');
  expect(server.textContent).toContain('Set server error');
});

test('setRange writes both ends', async () => {
  const { el } = await open('DATE-A21-F13');
  const events: unknown[] = [];
  el.addEventListener('war-range-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  expect(el.setRange('2024-03-04', '2024-03-10')).toBe(true);
  expect(el.rangeValue).toEqual({ start: '2024-03-04', end: '2024-03-10' });
  expect(events.length).toBeGreaterThan(0);
});

test('a cancelled before-open keeps the popup closed', async () => {
  const { el } = await open('DATE-A21-F16');
  el.show();
  await el.updateComplete;
  expect(el.open).toBe(false);
});

test('the mobile examples use the sheet variant', async () => {
  const { el } = await open('DATE-A19-F10');
  expect(el.variant).toBe('mobile');
  const { el: fullscreen } = await open('DATE-A19-F12');
  expect(fullscreen.mobilePresentation).toBe('fullscreen');
});
