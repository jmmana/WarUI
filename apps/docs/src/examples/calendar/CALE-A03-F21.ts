import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, slider, resizableBox } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week', dayCount: 14, dayMinWidth: 120 });";

export default {
  featureId: "CALE-A03-F21",
  title: "Minimum column width and horizontal scroll",
  description: "dayMinWidth keeps columns readable; the grid scrolls sideways when the frame is too narrow.",
  expectedBehavior: "With dayMinWidth the 14-day grid scrolls horizontally inside the narrow frame; at 0 the columns shrink to fit.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "dayMinWidth", type: "number", description: "Minimum column width in px; 0 disables." },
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
    const frame = resizableBox(doc, 360, 360);
    target.append(frame);
    const { calendar } = mountCalendar(doc, frame, (host) => new WarCalendar(host, { view: 'week', dayCount: 14, dayMinWidth: 120, events: sampleEvents(), sizing: 'fill' }));
    target.append(slider(doc, 'dayMinWidth', 0, 300, 120, (n) => calendar.setOptions({ dayMinWidth: n })));
  },
} satisfies Example;
