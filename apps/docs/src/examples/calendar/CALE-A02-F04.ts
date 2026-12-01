import type { Example } from '../../lib/examples.js';
import { WarMonthView } from '../../../../../packages/components/src/calendar/war-month-view.js';
import { select, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarMonthView } from '@warlockcode/warui';

const view = new WarMonthView(host, {
  showAdjacentDays: true,
  adjacentDaysStyle: 'dimmed',
  weeksMode: 'fixed',
  dayCellClassNames: ({ isOtherMonth }) => (isOtherMonth ? 'my-other' : undefined),
});
view.mount();
view.setOptions({ showAdjacentDays: false });`;

export default {
  featureId: 'CALE-A02-F04',
  title: 'Adjacent-month days visibility',
  description:
    'Show leading and trailing days from the neighbouring months normally or dimmed, or hide them as blank cells.',
  expectedBehavior:
    'Dimmed adjacent days have reduced emphasis and carry war-cal-day--other-month. When hidden, those cells stay in the grid so the layout is preserved, but they show no number, are aria-hidden and cannot be focused; arrow keys skip them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'showAdjacentDays',
      description:
        'Default true. When false, adjacent cells render blank with role="presentation" and aria-hidden, and keyboard navigation skips them.',
      type: 'boolean',
    },
    {
      kind: 'Option',
      name: 'adjacentDaysStyle',
      description:
        "Default 'dimmed'. 'dimmed' adds war-cal-day--dimmed and colours the number with the --war-color-border token (3:1 on the surface).",
      type: "'normal' | 'dimmed'",
    },
    {
      kind: 'Option',
      name: 'weeksMode',
      description: "Default 'fixed' (6 rows). 'dynamic' renders only the rows the month needs.",
      type: "'fixed' | 'dynamic'",
    },
    {
      kind: 'Option',
      name: 'dayCellClassNames',
      description:
        'Returns extra class names for each visible day cell. Every adjacent cell always carries war-cal-day--other-month.',
      type: '(info: DayCellInfo) => string | readonly string[] | null | undefined',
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
      showAdjacentDays: true,
      adjacentDaysStyle: 'dimmed',
      weeksMode: 'fixed',
    });
    view.mount();
    target.append(
      toggle(doc, 'showAdjacentDays', true, (checked) =>
        view.setOptions({ showAdjacentDays: checked }),
      ),
      select(doc, 'adjacentDaysStyle', ['normal', 'dimmed'], 'dimmed', (value) =>
        view.setOptions({ adjacentDaysStyle: value as 'normal' | 'dimmed' }),
      ),
      select(doc, 'weeksMode', ['fixed', 'dynamic'], 'fixed', (value) =>
        view.setOptions({ weeksMode: value as 'fixed' | 'dynamic' }),
      ),
      host,
    );
  },
} satisfies Example;