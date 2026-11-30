import type { Example } from '../../lib/examples.js';
import { WarSizedCalendar } from '../../../../../packages/components/src/calendar/war-calendar-sizing.js';
import { choice, eventLog, range } from '../../lib/calendar-demo.js';

const source = `import { WarSizedCalendar } from '@warlockcode/warui';

const calendar = new WarSizedCalendar(host, {
  sizing: 'fixed',
  width: 600,      // number = px, or a CSS length such as '40rem'
  height: 400,
});
calendar.on('resize', ({ width, height }) => console.log(width, height));
calendar.mount();
calendar.setOptions({ width: '50%', height: '30rem' });`;

export default {
  featureId: 'CALE-A01-F04',
  title: 'Fixed sizing mode',
  description:
    'Render the calendar at explicit width and height values. The body scrolls internally and the outer root never does.',
  expectedBehavior:
    'The outer box matches the configured size. Header, toolbar and footer keep their natural heights while the body takes the remaining space and scrolls internally. Moving a slider or changing the unit resizes the calendar live without remounting and adds one resize entry to the log. Invalid values are rejected and the previous value is kept.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "sizing: 'fixed'",
      description:
        'Applies the configured size to the root. The root has overflow hidden; the body absorbs the remaining height and scrolls.',
      type: "'fixed' | 'auto' | 'fill'",
    },
    {
      kind: 'Option',
      name: 'width, height',
      description:
        'Numbers are px. Strings must be a CSS length with a unit. Negative, NaN or malformed values are rejected, the previous value is kept and a development-mode warning is logged. If the height is below the combined header, toolbar and footer height, the body collapses to 0 and a development-mode warning is logged.',
      type: 'number | string',
    },
    {
      kind: 'Method',
      name: 'setOptions',
      description: 'Changes the size live. A call that changes width or height emits exactly one resize event.',
      type: '(options: WarSizedCalendarOptions) => void',
    },
    {
      kind: 'Event',
      name: 'resize',
      description: 'Payload is the measured root size in px.',
      type: '{ width: number; height: number }',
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
    host.style.cssText =
      'block-size:900px;max-inline-size:100%;overflow:auto;border:1px dashed currentColor';
    let width = 600;
    let height = 400;
    let unit = 'px';
    const format = (raw: number, max: number): number | string =>
      unit === 'rem'
        ? `${Math.round((raw / 16) * 10) / 10}rem`
        : unit === '%'
          ? `${Math.round((raw / max) * 100)}%`
          : raw;
    const calendar = new WarSizedCalendar(host, {
      sizing: 'fixed',
      width: format(width, 1200),
      height: format(height, 900),
      toolbarContent: 'Toolbar',
      footerContent: 'Footer',
    });
    const log = eventLog(doc);
    calendar.on('resize', ({ width: w, height: h }) =>
      log.write(`resize: ${Math.round(w)} x ${Math.round(h)}`),
    );
    calendar.mount();
    const update = () =>
      calendar.setOptions({ width: format(width, 1200), height: format(height, 900) });
    target.append(
      range(doc, 'Width', 240, 1200, width, (value) => {
        width = value;
        update();
      }),
      range(doc, 'Height', 200, 900, height, (value) => {
        height = value;
        update();
      }),
      choice(doc, 'Unit', ['px', 'rem', '%'], unit, (value) => {
        unit = value;
        update();
      }),
      host,
      log.element,
    );
  },
} satisfies Example;