import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { hiddenDays: [0, 6] });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F20',
  title: 'Hidden weekdays',
  description:
    'Hide specific weekday columns, for example weekends, for business-only calendars.',
  expectedBehavior:
    'Hidden columns disappear and the others widen; aria-colcount reflects the visible columns and keyboard navigation skips them. Hiding all seven weekdays is rejected with a warning and the previous valid value is kept. Week numbers are unaffected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'hiddenDays',
      description:
        'Weekdays (0 = Sunday) that are not rendered; all seven is rejected.',
      type: 'number[]',
    },
    {
      kind: 'Property',
      name: 'weekendsVisible',
      description: 'When false the weekendDays are hidden too.',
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
    const calendar = new WarCalendar(host, {
      hiddenDays: [0, 6],
      weekNumbers: true,
    });
    const hidden = [true, false, false, false, false, false, true];
    calendar.mount();
    target.append(
      toggle(doc, 'weekendsVisible', false, (checked) =>
        calendar.setOptions({ weekendsVisible: checked }),
      ),
      toggle(doc, 'hide Sun', true, (checked) => {
        hidden[0] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      toggle(doc, 'hide Mon', false, (checked) => {
        hidden[1] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      toggle(doc, 'hide Tue', false, (checked) => {
        hidden[2] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      toggle(doc, 'hide Wed', false, (checked) => {
        hidden[3] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      toggle(doc, 'hide Thu', false, (checked) => {
        hidden[4] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      toggle(doc, 'hide Fri', false, (checked) => {
        hidden[5] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      toggle(doc, 'hide Sat', true, (checked) => {
        hidden[6] = checked;
        calendar.setOptions({
          hiddenDays: hidden.flatMap((h, d) => (h ? [d] : [])),
        });
      }),
      host,
      log.element,
    );
  },
} satisfies Example;
