import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `calendar.scrollToTime('14:00');`;

export default {
  featureId: "CALE-A03-F10",
  title: "Initial scroll time and scroll-to-time method",
  description: "initialScrollTime positions the time grid on mount and scrollToTime moves it later.",
  expectedBehavior: "The grid opens at the initial time; the buttons scroll to other times.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "initialScrollTime", type: "string | null", description: "HH:MM scrolled to on mount." },
    { kind: "Method", name: "scrollToTime(time)", type: "void", description: "Scrolls the grid to a time." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events: sampleEvents(), initialScrollTime: '09:00', height: 360 }));
    for (const t of ['00:00', '09:00', '14:00', '20:00']) target.append(action(doc, t, () => calendar.scrollToTime(t)));
  },
} satisfies Example;
