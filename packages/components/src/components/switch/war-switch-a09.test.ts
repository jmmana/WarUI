import { afterEach, expect, test } from 'vitest';
import { pluralMessage, pseudoText } from './switch-format.js';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

async function make(
  props: Partial<WarSwitch> = {},
  label = 'Zebra',
): Promise<WarSwitch> {
  const el = new WarSwitch();
  el.textContent = label;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

test('formats counts, plurals, currency and digits for the locale', async () => {
  const el = await make({ locale: 'de', count: 1234.5 });
  expect(el.formattedValues).toBe('1.234,5');
  el.countForms = { one: '# item', other: '# items' };
  el.count = 1;
  el.locale = 'en';
  expect(el.formattedValues).toBe('1 item');
  el.count = undefined;
  el.amount = 5;
  el.currency = 'EUR';
  expect(el.formattedValues).toBe('€5.00');
  el.currency = '';
  el.numberingSystem = 'arab';
  expect(el.formattedValues).toBe('٥');
  expect(pluralMessage({ other: '# x' }, 2, 'en', '2')).toBe('2 x');
});

test('message overrides, pseudo locale and fallbacks', async () => {
  const el = await make({ textAlternative: true });
  el.setMessages({ switchOff: 'Nope' });
  expect(el.describe()).toBe('Zebra: Nope');
  el.pseudoLocale = true;
  expect(el.describe()).toContain(pseudoText('Nope'));
  el.messages = undefined;
  el.pseudoLocale = false;
  expect(el.describe()).toBe('Zebra: Off');
});

test('locale changes keep state, emit an event and sort labels', async () => {
  const el = await make({ group: 'l', checked: true });
  await make({ group: 'l' }, 'Äpfel');
  const seen: string[] = [];
  el.addEventListener('war-localechange', (e) =>
    seen.push((e as CustomEvent<{ locale: string }>).detail.locale),
  );
  el.locale = 'es';
  await el.updateComplete;
  expect(seen).toEqual(['es']);
  expect(el.checked).toBe(true);
  expect(el.sortedLabels()).toEqual(['Äpfel', 'Zebra']);
  el.writingMode = 'vertical-rl';
  el.bidi = 'rtl';
  await el.updateComplete;
  expect(el.dataset.writing).toBe('vertical-rl');
  expect(
    el.shadowRoot!.querySelector('[part="label"]')!.getAttribute('dir'),
  ).toBe('rtl');
});
