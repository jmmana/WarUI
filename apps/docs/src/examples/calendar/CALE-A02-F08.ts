import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, toggle, choice } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { weekNumbers: true, weekNumberRule: 'iso', firstDay: 1 });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F08',
  title: 'Week numbers column',
  description:
    'A leading column shows the week number of each row using ISO-8601, the locale convention or a custom function.',
  expectedBehavior:
    'A narrow column appears at the inline start (right in RTL) with the week number of each row, announced as "Week N". ISO uses the week containing the row Thursday; locale uses the locale week system; custom renders the function result as given.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'weekNumbers',
      description: 'Show the week-number column.',
      type: 'boolean',
    },
    {
      kind: 'Property',
      name: 'weekNumberRule',
      description:
        "'iso', 'locale' (locale first day and minimal days) or 'custom'.",
      type: "'iso' | 'locale' | 'custom'",
    },
    {
      kind: 'Property',
      name: 'weekNumberCalculation',
      description: 'Used by the custom rule; receives the row start date.',
      type: '((start: Date) => string | number) | null',
    },
    {
      kind: 'Property',
      name: 'weekNumberFormat',
      description: 'Prefix placed before each number.',
      type: 'string',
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
    host.style.blockSize = '420px';
    const log = eventLog(doc);
    const calendar = new WarCalendar(host, {
      weekNumbers: true,
      weekNumberRule: 'iso',
      firstDay: 1,
      weekNumberFormat: 'KW ',
      weekNumberCalculation: (start) => `#${start.getDate()}`,
    });

    calendar.mount();
    target.append(
      toggle(doc, 'weekNumbers', true, (checked) =>
        calendar.setOptions({ weekNumbers: checked }),
      ),
      choice(
        doc,
        'weekNumberRule',
        ['iso', 'locale', 'custom'],
        'iso',
        (value) =>
          calendar.setOptions({
            weekNumberRule: value as 'iso' | 'locale' | 'custom',
          }),
      ),
      choice(doc, 'firstDay', ['0', '1'], '1', (value) =>
        calendar.setOptions({ firstDay: Number(value) }),
      ),
      choice(doc, 'weekNumberFormat', ['', 'KW ', 'W'], 'KW ', (value) =>
        calendar.setOptions({ weekNumberFormat: value }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;
