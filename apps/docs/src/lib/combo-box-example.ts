import type { WarComboBox } from '@warlockcode/warui';
import type { Control } from './examples.js';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-combo-box',
  names: {
    html: 'war-combo-box',
    react: 'WarComboBox',
    angular: 'war-combo-box-angular',
    vue: 'WarComboBox',
    blazor: 'WarComboBox',
  },
});

export const countries = [
  'Austria',
  'Brazil',
  'Canada',
  'Colombia',
  'Germany',
  'Japan',
  'Mexico',
  'New Zealand',
  'Portugal',
  'São Tomé and Príncipe',
  'South Africa',
  'United States',
];

export interface ComboBoxExtras {
  options?: readonly unknown[];
  setup?: (
    box: WarComboBox,
    values: Readonly<Record<string, string | boolean | number>>,
  ) => void;
  /** Extra controls next to the theme switch; their values reach `setup`. */
  controls?: readonly Control[];
  /** Extra output (a panel, a table, a counter) shown under the field. */
  panel?: (
    doc: Document,
    box: WarComboBox,
    log: HTMLElement,
  ) => Node | undefined;
  /** Buttons under the field; the returned value is logged. */
  actions?: readonly (readonly [string, (box: WarComboBox) => unknown])[];
  /** Wrap the field in a form with submit and reset buttons. */
  form?: boolean;
}

/** Live example of one feature, with an event log and a theme switch. */
export function warComboBoxExample(
  featureId: string,
  title: string,
  description: string,
  attributes: readonly Attribute[] = [],
  extras: ComboBoxExtras = {},
) {
  const all: readonly Attribute[] = [['label', 'Country'], ...attributes];
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior: description,
      controls: [
        choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark']),
        ...(extras.controls ?? []),
      ],
      render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const doc = target.ownerDocument;
        const box = create(doc, '', all) as WarComboBox;
        box.options = extras.options ?? countries;
        extras.setup?.(box, values);
        const log = doc.createElement('output');
        log.setAttribute('data-log', '');
        log.style.display = 'block';
        log.style.minBlockSize = '16rem';
        const bar = doc.createElement('div');
        for (const [label, run] of extras.actions ?? []) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', () => {
            const result = run(box);
            if (result !== undefined) log.textContent = JSON.stringify(result);
          });
          bar.append(button, ' ');
        }
        for (const type of [
          'war-change',
          'war-filter-change',
          'war-limit',
          'war-reject',
          'war-state-change',
        ])
          box.addEventListener(type, (event) => {
            log.textContent = `${type}: ${JSON.stringify((event as CustomEvent<unknown>).detail)}`;
          });
        const panel = extras.panel?.(doc, box, log);
        if (!extras.form) {
          target.replaceChildren(box, bar, ...(panel ? [panel] : []), log);
          return;
        }
        const form = doc.createElement('form');
        form.innerHTML =
          '<button type="submit">Submit</button> <button type="reset">Reset</button>';
        form.prepend(box);
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          log.textContent = `submitted: ${JSON.stringify([...new FormData(form)])}`;
        });
        target.replaceChildren(form, bar, ...(panel ? [panel] : []), log);
      },
    },
    (frame) => source(frame, '', all),
  );
}
