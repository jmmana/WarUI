import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/war-month-view.js';
import { dateField, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(host, {
  nowIndicator: true,
  weekendDays: [0, 6],
  highlightPastDays: true,
});
view.mount();
// Friday-Saturday weekend, and a fixed "now":
view.setOptions({ weekendDays: [5, 6], now: new Date(2024, 2, 15) });`;

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default {
  featureId: 'CALE-A02-F06',
  title: 'Today, weekend and past-day styling',
  description:
    'Highlight today and separate weekends and past days with stable CSS classes and theme tokens.',
  expectedBehavior:
    "Today's cell gets an emphasised, ringed day number, war-cal-day--today and aria-current='date', and moves at local midnight without a reload. Weekend cells get war-cal-day--weekend following weekendDays. Past days get war-cal-day--past when the option is on.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'now',
      description:
        'Overrides the current time: a Date, a number, or a function. null (default) uses the real clock. Only the real clock and functions re-check at local midnight.',
      type: '(Date | number | (() => Date | number)) | null',
    },
    {
      kind: 'Option',
      name: 'nowIndicator',
      description: 'Default true. Turns the today class and aria-current on or off.',
      type: 'boolean',
    },
    {
      kind: 'Option',
      name: 'weekendDays',
      description: 'Default [0, 6]. Any subset of 0 (Sunday) to 6 (Saturday).',
      type: 'readonly number[]',
    },
    {
      kind: 'Option',
      name: 'highlightPastDays',
      description: 'Default false. Adds war-cal-day--past to days before today.',
      type: 'boolean',
    },
    {
      kind: 'Class',
      name: 'war-cal-day--today | --weekend | --past | --selected | --other-month | --dimmed | --hidden | --out-of-range',
      description:
        'Stable state classes on every day cell. Theme with --war-calendar-weekend-bg, --war-calendar-past-bg, --war-color-primary and --war-color-border.',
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
      nowIndicator: true,
      weekendDays: [0, 6],
      highlightPastDays: false,
    });
    view.mount();
    const weekend = new Set([0, 6]);
    const weekendToggles = dayNames.map((name, day) =>
      toggle(doc, name, weekend.has(day), (checked) => {
        if (checked) weekend.add(day);
        else weekend.delete(day);
        view.setOptions({ weekendDays: [...weekend] });
      }),
    );
    target.append(
      dateField(doc, 'now override', (date) => {
        view.setOptions({ now: date });
        view.gotoDate(date ?? new Date());
      }),
      toggle(doc, 'highlight past days', false, (checked) =>
        view.setOptions({ highlightPastDays: checked }),
      ),
      ...weekendToggles,
      host,
    );
  },
} satisfies Example;