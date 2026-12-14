import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { keyboardNavigation: true });
calendar.on('datefocus', ({ iso }) => console.log(iso));
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F19',
  title: 'Keyboard grid navigation',
  description:
    'ARIA grid keyboard model with a roving tabindex across the day cells.',
  expectedBehavior:
    'Exactly one cell has tabindex 0. Arrows move by day or week (left and right swap in RTL), Home and End go to the week edges, Ctrl+Home and Ctrl+End to the month edges, PageUp and PageDown change month and Shift+PageUp and Shift+PageDown change year. Moving past the month edge navigates. Enter or Space fires dateclick. Hidden weekday columns are skipped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'focusDate',
      description:
        'Moves focus to a date, navigating to its month when needed.',
      type: '(date: Date) => void',
    },
    {
      kind: 'Event',
      name: 'datefocus',
      description: 'Fires on every focus change between date cells.',
      type: "(type: 'datefocus', listener: (detail: { date: Date; iso: string }) => void) => () => void",
    },
    {
      kind: 'Event',
      name: 'dateclick',
      description: 'Fires on click, Enter and Space on a date cell.',
      type: "(type: 'dateclick', listener: (detail: { date: Date; iso: string; adjacent: boolean }) => void) => () => void",
    },
    {
      kind: 'Property',
      name: 'keyboardNavigation',
      description: 'Disable to turn the key handling off.',
      type: 'boolean',
    },
    {
      kind: 'Property',
      name: 'yearJumpKeys',
      description: 'Enable Shift+PageUp and Shift+PageDown year jumps.',
      type: 'boolean',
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
    const calendar = new WarCalendar(host, {});
    calendar.on('datefocus', ({ iso }) => log.write(`datefocus: ${iso}`));
    calendar.on('dateclick', ({ iso }) => log.write(`dateclick: ${iso}`));
    calendar.mount();
    target.append(
      action(doc, 'Focus 2026-03-15', () =>
        calendar.focusDate(new Date(2026, 2, 15)),
      ),
      toggle(doc, 'keyboardNavigation', true, (checked) =>
        calendar.setOptions({ keyboardNavigation: checked }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;
