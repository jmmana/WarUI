import { afterEach, describe, expect, it } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const element = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(element, { mode: 'date', display: 'inline', ...props });
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const names = (element: WarDateTimePicker) =>
  [...element.shadowRoot!.querySelectorAll('[aria-label]')].map((node) =>
    node.getAttribute('aria-label'),
  );

afterEach(() => document.body.replaceChildren());

describe('DATE-A16-F24 spoken strings follow the translation', () => {
  const range = {
    selection: 'range' as const,
    rangeValue: { start: '2024-03-10', end: '2024-03-12' },
    viewDate: Date.UTC(2024, 2, 15),
  };

  it('names the ends of a range in Spanish', async () => {
    const element = await mount({ ...range, locale: 'es', localizedUi: true });
    const said = names(element).join('|');
    expect(said).toContain('inicio del rango');
    expect(said).toContain('fin del rango');
    expect(said).toContain('dentro del rango');
    expect(said).not.toContain('range start');
  });

  it('stays in English without translations, as in 2.0.0', async () => {
    const element = await mount(range);
    expect(names(element).join('|')).toContain('range start');
  });

  it('names the mode switcher in Spanish', async () => {
    const element = await mount({
      allowedModes: ['date', 'month'],
      locale: 'es',
      localizedUi: true,
    });
    expect(names(element)).toContain('Modo del selector');
  });
});
