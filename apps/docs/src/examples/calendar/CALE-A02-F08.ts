import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/war-month-view.js';
import type { WeekNumberRule } from '../../../../../packages/components/src/calendar/month-math.js';
import { choice, textField, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(document.querySelector('#host'), {
  weekNumbers: true,
  weekNumberRule: 'iso',
  firstDay: 1,
  weekNumberFormat: 'KW ',
});
view.mount();

// Custom rule: the function receives the row's first day.
view.setOptions({
  weekNumberRule: 'custom',
  weekNumberCalculation: (rowStart) => 'R' + rowStart.getDate(),
});`;

export default {
  featureId: 'CALE-A02-F08',
  title: 'Week numbers column',
  description:
    'An optional leading column with the week number of each row. ISO uses the ISO-8601 week of the row\'s Thursday (weeks start on Monday, week 1 holds the first Thursday). Locale uses the week of the row\'s first day with weeks starting on firstDay and the locale\'s minimal days in the first week, so with firstDay 0 the numbers around the new year differ from ISO.',
  expectedBehavior:
    'A narrow column appears before the first day (on the right in RTL) with the week number of each row. Switching between iso and locale with firstDay 0 changes the numbers around the new year (try January 2021). Custom shows the value returned by the function as given. The column keeps a fixed width so day cells never shrink below their minimum width; the grid scrolls horizontally instead.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'weekNumbers',
      description: 'Shows the week-number column. Cells are role="rowheader" with aria-label "Week 14"; the column header is visually hidden.',
      type: 'boolean',
    },
    {
      kind: 'Option',
      name: 'weekNumberRule',
      description:
        'iso, locale or custom. Using iso with a firstDay other than 1 logs a development warning. custom without weekNumberCalculation falls back to iso with a warning.',
      type: "'iso' | 'locale' | 'custom'",
    },
    {
      kind: 'Option',
      name: 'weekNumberCalculation',
      description: 'Used by the custom rule. Receives the row\'s first day; the return value is rendered as given.',
      type: '(rowStart: Date) => number | string',
    },
    {
      kind: 'Option',
      name: 'weekNumberFormat',
      description: 'Prefix for numbers of the iso and locale rules, e.g. "KW ". The aria-label stays "Week 14".',
      type: 'string',
    },
    {
      kind: 'Option',
      name: 'firstDay',
      description: 'First day of the week, 0 (Sunday) to 6 (Saturday). Default 0.',
      type: 'number',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const host = doc.createElement('div');
    const view = new WarMonthView(host, {
      date: '2021-01-15',
      weekNumbers: true,
      weekNumberRule: 'iso',
      firstDay: 1,
      weekNumberCalculation: (rowStart) => `R${rowStart.getDate()}`,
    });
    view.mount();
    target.append(
      toggle(doc, 'weekNumbers', true, (checked) => view.setOptions({ weekNumbers: checked })),
      choice(
        doc,
        'weekNumberRule',
        [
          { value: 'iso', label: 'iso' },
          { value: 'locale', label: 'locale' },
          { value: 'custom', label: 'custom' },
        ],
        'iso',
        (value) => view.setOptions({ weekNumberRule: value as WeekNumberRule }),
      ),
      choice(
        doc,
        'firstDay',
        [
          { value: '1', label: 'Monday' },
          { value: '0', label: 'Sunday' },
          { value: '6', label: 'Saturday' },
        ],
        '1',
        (value) => view.setOptions({ firstDay: Number(value) }),
      ),
      textField(doc, 'weekNumberFormat', '', (value) =>
        view.setOptions({ weekNumberFormat: value }),
      ),
      toggle(doc, 'Right to left', false, (checked) =>
        view.setOptions({ direction: checked ? 'rtl' : 'ltr' }),
      ),
      host,
    );
  },
} satisfies Example;