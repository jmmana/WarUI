import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {
  view: 'week',
  sizing: 'fixed',
  height: 400,
  initialScrollTime: '08:00',
  stickyHeader: true,
  stickyHeaderShadow: true,
});
calendar.mount();
calendar.scrollToTime('18:00');`;

export default {
  featureId: "CALE-A01-F12",
  title: "Sticky header inside body scroll",
  description:
    "Keep the day headers pinned at the top of the scrolling body, with an optional shadow once scrolled.",
  expectedBehavior:
    "While scrolling, the day header row stays pinned and the shadow appears only after scrolling. With the option off, the header scrolls away with the content.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "stickyHeader",
      description:
        "Pins the column headers at the top of the body scroll container (scroll-padding keeps focused cells below it).",
      type: "boolean",
    },
    {
      kind: "Property",
      name: "stickyHeaderShadow",
      description:
        "Adds a shadow (and the class war-calendar__body--scrolled) only while scrollTop is greater than 0.",
      type: "boolean",
    },
    {
      kind: "Method",
      name: "scrollToTime",
      description:
        "Scrolls the body to a time of day.",
      type: "(time: string | number | Date, options?: { behavior?: 'auto' | 'smooth' | 'instant' }) => void",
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
    const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', width: 700, height: 400, initialScrollTime: '08:00' });
    calendar.mount();
    target.append(
      toggle(doc, 'stickyHeader', true, (checked) => calendar.setOptions({ stickyHeader: checked })),
      toggle(doc, 'stickyHeaderShadow', true, (checked) => calendar.setOptions({ stickyHeaderShadow: checked })),
      action(doc, 'Scroll to 18:00', () => calendar.scrollToTime('18:00')),
      host,
    );
  },
} satisfies Example;
