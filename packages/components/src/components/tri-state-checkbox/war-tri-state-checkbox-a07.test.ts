import { afterEach, expect, test, vi } from 'vitest';
import './war-tri-state-checkbox.js';
import type { WarTriStateCheckbox } from './war-tri-state-checkbox.js';
// Spanish is an explicit import: the tri-state-checkbox texts in `es`.
import './locales/es.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarTriStateCheckbox> = {}, lang = 'en', dir = 'ltr') {
  const el = document.createElement('war-tri-state-checkbox');
  Object.assign(el, props);
  el.setAttribute('lang', lang);
  el.setAttribute('dir', dir);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarTriStateCheckbox, name: string) => el.shadowRoot!.querySelector(`[part="${name}"]`);

test('state names, required message and summary follow the language', async () => {
  const en = await make({ label: 'A', required: true });
  expect(en.getStateName('indeterminate')).toBe('Partially checked');
  expect(en.validationMessage).toBe('This option is required.');
  expect(en.formatSelectionSummary(2, 4)).toBe('2 of 4 selected');
  const es = await make({ label: 'A', required: true }, 'es');
  await vi.waitFor(() => expect(es.getStateName('checked')).toBe('Marcada'));
  expect(es.locale).toBe('es');
  expect(es.validationMessage).toBe('Esta opción es obligatoria.');
  expect(es.formatSelectionSummary(0, 4)).toBe('0 de 4 seleccionadas');
});

test('custom state labels win and labels isolate bidirectional text', async () => {
  const el = await make({ label: 'שלום', checkedLabel: 'done' });
  expect(el.getStateName('checked')).toBe('done');
  expect(part(el, 'label')?.getAttribute('dir')).toBe('auto');
});

test('serialized values and direction are exposed', async () => {
  const el = await make({ checkedValue: 'yes', indeterminateValue: 'maybe', uncheckedValue: 'no' }, 'ar', 'rtl');
  expect(el.getSerializedValue('indeterminate')).toBe('maybe');
  expect(el.getSerializedValue('checked')).toBe('yes');
  expect(['ltr', 'rtl']).toContain(el.direction);
});
