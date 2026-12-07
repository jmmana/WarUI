import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, readout, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { view: 'day', sizing: 'fixed', height: 400, initialScrollTime: '09:00' });
calendar.on('scroll', ({ top, range }) => console.log(top, range));
calendar.mount();
calendar.scrollToTime('13:30', { behavior: 'smooth' });`;

export default {
  featureId: "CALE-A01-F14",
  title: "Scroll container API",
  description:
    "Read and set the body scroll position, scroll to a time or date, and listen to throttled scroll events.",
  expectedBehavior:
    "On mount the body is already at 09:00 with no visible jump. The buttons scroll to the requested time, smoothly or instantly, and the readout follows the throttled scroll events.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "initialScrollTime",
      description:
        "Time ('HH:MM') applied before the first paint in the week and day views.",
      type: "string | null",
    },
    {
      kind: "Method",
      name: "scrollToTime",
      description:
        "Places the slot top at the body top, below any sticky header. Times outside the day clamp; calls before mount are queued; smooth degrades to auto under prefers-reduced-motion.",
      type: "(time: string | number | Date, options?: { behavior?: 'auto' | 'smooth' | 'instant' }) => void",
    },
    {
      kind: "Method",
      name: "scrollTo / scrollToDate / getScrollElement",
      description:
        "Low-level scrolling. In auto sizing the page scroller is returned instead of the body.",
      type: "(options: { top?: number; left?: number; behavior?: string }) => void",
    },
    {
      kind: "Event",
      name: "scroll",
      description:
        "At most one per animation frame, with the top, left and visible time range.",
      type: "{ top: number; left: number; range: { start: string; end: string } | null }",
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
    const calendar = new WarCalendar(host, { view: 'day', sizing: 'fixed', width: 480, height: 400, initialScrollTime: '09:00' });
    const position = readout(doc, 'scrollTop');
    calendar.on('scroll', ({ top, range }) =>
      position.set(`${Math.round(top)}px, ${range?.start ?? ''} to ${range?.end ?? ''}`),
    );
    calendar.mount();
    const time = doc.createElement('input');
    time.type = 'time';
    time.value = '14:30';
    time.setAttribute('aria-label', 'Time to scroll to');
    let smooth = true;
    const behavior = () => (smooth ? 'smooth' : 'auto');
    target.append(
      time,
      action(doc, 'Scroll to time', () => calendar.scrollToTime(time.value, { behavior: behavior() })),
      action(doc, 'Scroll to now', () => calendar.scrollToTime(new Date(), { behavior: behavior() })),
      toggle(doc, 'Smooth behaviour', true, (checked) => (smooth = checked)),
      position.element,
      host,
    );
  },
} satisfies Example;
