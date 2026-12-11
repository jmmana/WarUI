import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, minDate: '2026-01-01' });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F14",
  title: "Limit Clamping for Jumps",
  description: "Jumps outside the limits clamp to the nearest allowed date.",
  expectedBehavior: "goTo before minDate lands on minDate.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "goTo",
      description: "Moves to a date, clamped to the limits.",
      type: "(date) => void",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, minDate: '2026-01-01' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
