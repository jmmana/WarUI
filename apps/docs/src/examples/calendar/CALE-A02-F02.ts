import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, choice } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { firstDay: 1, locale: 'de-DE', dayHeaderFormat: 'short' });
calendar.mount();`;

export default {
  featureId: 'CALE-A02-F02',
  title: 'First day of week and locale',
  description:
    'Choose which weekday starts each row and localise weekday names, the month title and day labels.',
  expectedBehavior:
    'Changing firstDay rotates the header columns and recomputes the leading days. Changing locale updates weekday names, the title and the cell labels without remounting. When firstDay is null the locale default applies; out of range values are clamped to 0-6 and unknown locales fall back to en-US.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'firstDay',
      description:
        'First weekday, 0 (Sunday) to 6. null uses the locale default; other values are clamped.',
      type: 'number | null',
    },
    {
      kind: 'Property',
      name: 'locale',
      description:
        'BCP 47 tag used for headers, title and aria-labels. Unknown tags fall back to en-US.',
      type: 'string | null',
    },
    {
      kind: 'Property',
      name: 'dayHeaderFormat',
      description:
        'Width of the weekday header text; the aria-label always has the full name.',
      type: "'narrow' | 'short' | 'long'",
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
    const calendar = new WarCalendar(host, { firstDay: 0, locale: 'en-US' });

    calendar.mount();
    target.append(
      choice(
        doc,
        'firstDay',
        ['0', '1', '2', '3', '4', '5', '6'],
        '0',
        (value) => calendar.setOptions({ firstDay: Number(value) }),
      ),
      choice(
        doc,
        'locale',
        ['en-US', 'de-DE', 'ar-EG', 'ja-JP', 'fr-FR'],
        'en-US',
        (value) => calendar.setOptions({ locale: value }),
      ),
      choice(
        doc,
        'dayHeaderFormat',
        ['narrow', 'short', 'long'],
        'short',
        (value) =>
          calendar.setOptions({
            dayHeaderFormat: value as 'narrow' | 'short' | 'long',
          }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;
