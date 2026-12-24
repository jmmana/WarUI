import { pickerExample, select, show } from '../../lib/datetime-example.js';

/** The seven kinds of selection, as the pair of properties that gives each. */
const KINDS = {
  single: ['date', 'single'],
  multiple: ['date', 'multiple'],
  range: ['date', 'range'],
  week: ['week', 'single'],
  month: ['month', 'single'],
  quarter: ['quarter', 'single'],
  year: ['year', 'single'],
} as const;

export default pickerExample({
  featureId: 'DATE-A05-F19',
  title: 'Runtime selection-mode switching',
  description:
    'modeSwitchPolicy says what becomes of the value when selection or mode change: clear it, convert it or keep its first day.',
  expectedBehavior:
    'With 10 to 20 March selected, convert gives March in month and 10 March in single; war-selection-mode-change reports the old and the new kind and value.',
  controls: [
    select('kind', 'selection kind', 'month', Object.keys(KINDS)),
    select('policy', 'modeSwitchPolicy', 'convert', [
      'clear',
      'convert',
      'keep-first',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'modeSwitchPolicy',
      type: "'clear' | 'convert' | 'keep-first'",
      description: 'Without it a change of kind converts nothing.',
    },
    {
      kind: 'Event',
      name: 'war-selection-mode-change',
      type: '{ selection, previousSelection, value, previousValue, reason }',
      description: "reason is 'switch' when the policy applied a change.",
    },
  ],
  attributes: [
    ['selection', 'range'],
    ['mode-switch-policy', 'convert'],
  ],
  props: () => ({ mode: 'date', selection: 'range', valueType: 'date' }),
  setup(h, v) {
    h.el.show();
    h.el.addEventListener('war-selection-mode-change', (e) => {
      h.log(`selection-mode-change ${show((e as CustomEvent).detail)}`);
    });
    void h.el.updateComplete.then(async () => {
      h.el.select({ start: '2024-03-10', end: '2024-03-20' });
      await h.el.updateComplete;
      h.el.modeSwitchPolicy = v.policy as 'convert';
      const [mode, selection] = KINDS[v.kind as keyof typeof KINDS];
      h.el.mode = mode;
      h.el.selection = selection;
    });
  },
});
