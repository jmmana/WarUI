import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import {
  choice,
  eventLog,
  numberField,
  toggle,
} from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'auto', maxHeight: null });
calendar.on('contentheight', ({ height }) => console.log(height));
calendar.mount();`;

export default {
  featureId: 'CALE-A01-F05',
  title: 'Auto-height sizing mode',
  description:
    'The calendar grows to fit its content and the page scrolls instead of the widget.',
  expectedBehavior:
    'The calendar height matches its content with no inner scrollbar, and the text below shifts when the view changes. Setting maxHeight caps the height and turns on internal scrolling from that point.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sizing',
      description:
        "Set to 'auto': the root height follows the content and the body does not scroll.",
      type: "'fixed' | 'auto' | 'fill' | 'aspect'",
    },
    {
      kind: 'Property',
      name: 'maxHeight',
      description:
        'Optional cap. When exceeded the root height equals maxHeight and the body scrolls.',
      type: 'number | string | null',
    },
    {
      kind: 'Event',
      name: 'contentheight',
      description:
        'Fires with the new height after any content-driven height change.',
      type: '{ height: number }',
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
    const before = doc.createElement('p');
    before.textContent =
      'Text before the calendar. The page scrolls, not the widget.';
    const after = doc.createElement('p');
    after.textContent =
      'Text after the calendar moves when the height changes.';
    const host = doc.createElement('div');
    const calendar = new WarCalendar(host, { sizing: 'auto' });
    const log = eventLog(doc);
    calendar.on('contentheight', ({ height }) =>
      log.write(`contentheight: ${height}`),
    );
    calendar.mount();
    target.append(
      choice(doc, 'view', ['month', 'week'], 'month', (v) =>
        calendar.setOptions({ view: v as 'month' | 'week' }),
      ),
      toggle(doc, '6 fixed week rows', false, (checked) =>
        calendar.setOptions({ fixedWeeks: checked }),
      ),
      numberField(doc, 'maxHeight (px)', null, (v) =>
        calendar.setOptions({ maxHeight: v }),
      ),
      before,
      host,
      after,
      log.element,
    );
  },
} satisfies Example;
