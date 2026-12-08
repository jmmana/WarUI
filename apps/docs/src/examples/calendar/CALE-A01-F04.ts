import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, eventLog, slider } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', width: 600, height: 400 });
calendar.on('resize', ({ width, height }) => console.log(width, height));
calendar.mount();
calendar.setOptions({ width: '40rem' });`;

export default {
  featureId: "CALE-A01-F04",
  title: "Fixed sizing mode",
  description:
    "Render the calendar at explicit width and height, with the body scrolling inside the fixed box.",
  expectedBehavior:
    "The outer box matches the configured size. Header, toolbar and footer keep their natural height while the body absorbs the rest and scrolls. The sliders resize the calendar live without remounting.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "sizing",
      description:
        "Set to 'fixed' to use width and height. Header, toolbar and footer keep their natural height; the body scrolls and the root never does.",
      type: "'fixed' | 'auto' | 'fill' | 'aspect'",
    },
    {
      kind: "Property",
      name: "width / height",
      description:
        "Number (px) or CSS length. Negative or NaN values are rejected with a warning and the previous value is kept. Each change emits one resize event.",
      type: "number | string",
    },
    {
      kind: "Method",
      name: "setOptions",
      description:
        "Updates the size without remounting.",
      type: "(options: WarCalendarOptions) => void",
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
    const stage = doc.createElement('div');
    stage.style.cssText = 'inline-size:100%;block-size:900px;max-inline-size:100%;overflow:auto';
    const host = doc.createElement('div');
    stage.append(host);
    const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', width: 600, height: 400 });
    const log = eventLog(doc);
    calendar.on('resize', ({ width, height }) => log.write(`resize: ${width} x ${height}`));
    calendar.mount();
    let unit = 'px';
    let width = 600;
    let height = 400;
    const format = (value: number, max: number) =>
      unit === 'rem' ? `${value / 16}rem` : unit === '%' ? `${(value / max) * 100}%` : value;
    const apply = () =>
      calendar.setOptions({ width: format(width, 1200), height: format(height, 900) });
    target.append(
      slider(doc, 'width', 240, 1200, width, (v) => ((width = v), apply())),
      slider(doc, 'height', 200, 900, height, (v) => ((height = v), apply())),
      choice(doc, 'unit', ['px', 'rem', '%'], unit, (v) => ((unit = v), apply())),
      stage,
      log.element,
    );
  },
} satisfies Example;
