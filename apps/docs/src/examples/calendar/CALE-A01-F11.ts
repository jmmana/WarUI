import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'fill', breakpointSource: 'viewport' });
calendar.mount();
calendar.setOptions({ breakpointSource: 'container' });`;

export default {
  featureId: "CALE-A01-F11",
  title: "Breakpoint source: container or viewport",
  description:
    "Measure breakpoints against the calendar container or the browser viewport.",
  expectedBehavior:
    "With the container source the two calendars report different breakpoints. With the viewport source both report the same breakpoint, which follows the simulated viewport width (an iframe).",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "breakpointSource",
      description:
        "'container' evaluates the calendar's own width; 'viewport' uses the window inner width of the calendar's document and updates on resize. Switching re-evaluates immediately.",
      type: "'container' | 'viewport'",
    },
    {
      kind: "Property",
      name: "initialBreakpoint",
      description:
        "Breakpoint used when no window is available.",
      type: "string | null",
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
    const frame = doc.createElement('iframe');
    frame.title = 'Simulated viewport';
    frame.style.cssText = 'inline-size:800px;max-inline-size:100%;block-size:300px;border:1px dashed currentColor';
    const small = readout(doc, 'Calendar at 300px');
    const large = readout(doc, 'Calendar at 900px');
    target.append(
      choice(doc, 'breakpointSource', ['container', 'viewport'], 'container', (v) => {
        for (const calendar of calendars) calendar.setOptions({ breakpointSource: v as 'container' | 'viewport' });
        for (const calendar of calendars) calendar.flush();
        show();
      }),
      choice(doc, 'Simulated viewport width', ['400', '800', '1200'], '800', (v) => {
        frame.style.inlineSize = `${v}px`;
      }),
      small.element,
      large.element,
      frame,
    );
    const inner = frame.contentDocument;
    const calendars: WarCalendar[] = [];
    const show = () => {
      small.set(calendars[0]?.activeBreakpoint ?? '');
      large.set(calendars[1]?.activeBreakpoint ?? '');
    };
    if (!inner) return;
    for (const width of [300, 900]) {
      const host = inner.createElement('div');
      host.style.cssText = `inline-size:${width}px;max-inline-size:100%;margin-block-end:0.5rem`;
      inner.body.append(host);
      const calendar = new WarCalendar(host, { sizing: 'fill' });
      calendar.on('breakpointchange', show);
      calendar.mount();
      calendars.push(calendar);
    }
    show();
  },
} satisfies Example;
