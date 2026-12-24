import type { WarMonthYearPicker, WarMonthYearPickerLocaleText } from '@warlockcode/warui';
import type { KitDemo } from './kit-example.js';

type Demo = KitDemo<WarMonthYearPicker>;

/** Adds a labelled control to the bar of demo buttons, or after the picker without one. */
function renderField(demo: Demo, label: string, control: HTMLElement): void {
  const field = demo.el('label', `${label} `);
  field.append(control);
  (demo.stage.firstElementChild ?? demo.stage).append(field);
}

/** Adds a select that applies its first option now and each later choice. */
export function renderSelect(
  demo: Demo,
  label: string,
  options: readonly string[],
  apply: (value: string) => unknown,
): void {
  const select = demo.doc.createElement('select');
  for (const value of options) select.append(demo.el('option', value, { value }));
  select.addEventListener('change', () => void apply(select.value));
  renderField(demo, label, select);
  void apply(options[0]!);
}

/** Adds a checkbox that applies its state now and on each change. */
export function renderCheckbox(
  demo: Demo,
  label: string,
  isChecked: boolean,
  apply: (checked: boolean) => unknown,
): void {
  const box = demo.doc.createElement('input');
  box.type = 'checkbox';
  box.checked = isChecked;
  box.addEventListener('change', () => void apply(box.checked));
  renderField(demo, label, box);
  void apply(isChecked);
}

/** Adds a text or range input that applies its value now and on each change. */
export function renderInput(
  demo: Demo,
  label: string,
  type: 'text' | 'range',
  value: string,
  apply: (value: string) => unknown,
): void {
  const input = demo.el('input', '', type === 'range' ? { type, min: '0', max: '3000', step: '100' } : { type, size: '10' }) as HTMLInputElement;
  input.value = value;
  input.addEventListener('change', () => void apply(input.value));
  renderField(demo, label, input);
  void apply(value);
}

/** Adds an editor of `YYYY-MM` periods: a field to add one and a button to remove each. */
export function renderPeriodEditor(
  demo: Demo,
  label: string,
  initial: readonly string[],
  apply: (periods: string[]) => unknown,
): void {
  let periods = [...initial];
  const chips = demo.el('span');
  const sync = (): void => {
    chips.replaceChildren(
      ...periods.map((period) => {
        const chip = demo.el('button', `${period} \u00d7`, { type: 'button', 'aria-label': `Remove ${period}` });
        chip.addEventListener('click', () => {
          periods = periods.filter((other) => other !== period);
          sync();
        });
        return chip;
      }),
    );
    void apply([...periods]);
  };
  renderInput(demo, label, 'text', '', (value) => {
    if (!/^\d{4}-\d{2}$/.test(value) || periods.includes(value)) return;
    periods = [...periods, value];
    sync();
  });
  (demo.stage.firstElementChild ?? demo.stage).append(chips);
  sync();
}

/** Reason and summary texts of the two locales the demos offer. */
export const LOCALE_TEXTS: Readonly<Record<string, WarMonthYearPickerLocaleText>> = {
  en: {},
  es: {
    disabledPast: 'No disponible, periodo pasado',
    disabledFuture: 'No disponible, periodo futuro',
    beforeMin: 'Antes del primer periodo permitido',
    afterMax: 'Posterior al último periodo permitido',
    blackout: 'Periodo bloqueado',
    readOnly: 'Solo lectura',
    unavailable: 'No disponible',
    availabilitySummary: '{year}: {available} de {total} meses disponibles',
    availabilitySummaryForms: { one: '{year}: un mes disponible' },
    noMonthsAvailable: 'No hay meses disponibles en {year}',
  },
};

/** Writes what the picker's live region says to the log. */
export function syncLiveLog(demo: Demo): void {
  let last = '';
  const timer = setInterval(() => {
    if (!demo.s.isConnected) return clearInterval(timer);
    const text = demo.s.shadowRoot?.querySelector('[aria-live="polite"]')?.textContent?.trim();
    if (text && text !== last) demo.log(`announced: ${(last = text)}`);
  }, 200);
}
