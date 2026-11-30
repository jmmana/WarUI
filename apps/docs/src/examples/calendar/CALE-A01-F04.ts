import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { WarCalendarFixedSizing } from '../../../../../packages/components/src/calendar/war-calendar-sizing.js';
import { eventLog } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host);
calendar.mount();
const sizing = new WarCalendarFixedSizing(calendar, { width: 600, height: 400 });
sizing.on('resize', ({ width, height }) => console.log(width, height));
sizing.setSize({ width: '40rem', height: 500 });`;

export default {
  featureId: 'CALE-A01-F04',
  title: 'Fixed sizing mode',
  description:
    'Render the calendar at an explicit width and height. The body scrolls internally when content overflows.',
  expectedBehavior:
    'The outer box matches the configured size. Header, toolbar and footer keep their natural height while the body absorbs the remaining space and scrolls. Each size change logs a single resize event.',
  status: 'experimental',
  controls: [
    { name: 'width', label: 'Width (240-1200)', type: 'number', default: 600, min: 240, max: 1200 },
    { name: 'height', label: 'Height (200-900)', type: 'number', default: 400, min: 200, max: 900 },
    {
      name: 'unit',
      label: 'Unit',
      type: 'select',
      default: 'px',
      options: [
        { value: 'px', label: 'px' },
        { value: 'rem', label: 'rem' },
        { value: '%', label: '%' },
      ],
    },
  ],
  api: [
    {
      kind: 'Class',
      name: 'WarCalendarFixedSizing',
      description:
        'Applies a fixed size to a mounted calendar. Numbers are px; strings accept CSS length units. Throws RangeError for invalid lengths.',
      type: '(calendar: WarCalendar, size: { width: number | string; height: number | string }) => WarCalendarFixedSizing',
    },
    {
      kind: 'Method',
      name: 'setSize',
      description:
        'Updates width and/or height without remounting and emits one resize event when the size changed.',
      type: '(size: Partial<{ width: number | string; height: number | string }>) => void',
    },
    {
      kind: 'Method',
      name: 'on',
      description: 'Subscribes to the resize event ({ width, height } as CSS lengths).',
      type: "(type: 'resize', listener: (detail) => void) => () => void",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const unit = String(values.unit);
    // Map the numeric ranges onto the selected unit.
    const scale = (value: number, pxPer: number) =>
      `${Number((value / pxPer).toFixed(2))}${unit}`;
    const pxPerUnit = unit === 'rem' ? 16 : unit === '%' ? 12 : 1;
    const heightPerUnit = unit === 'rem' ? 16 : unit === '%' ? 9 : 1;
    const width = scale(Number(values.width), pxPerUnit);
    const height = scale(Number(values.height), heightPerUnit);

    const log = eventLog(doc);
    const frame = doc.createElement('div');
    if (unit === '%') frame.style.cssText = 'inline-size:100%;block-size:900px';
    const host = doc.createElement('div');
    frame.append(host);
    const calendar = new WarCalendar(host);
    calendar.mount();
    const sizing = new WarCalendarFixedSizing(calendar, { width, height });
    sizing.on('resize', (detail) =>
      log.write(`resize ${detail.width} x ${detail.height}`),
    );
    target.append(frame, log.element);
  },
} satisfies Example;