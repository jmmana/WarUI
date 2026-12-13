import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, beforeNavigate: () => new Promise((r) => setTimeout(() => r(true), 300)) });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F25",
  title: "Asynchronous Navigation Guards",
  description: "beforeNavigate can return a promise.",
  expectedBehavior: "Navigation waits for the promise and runs only when true.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "beforeNavigate",
      description: "Guard before navigating.",
      type: "(nav) => boolean | Promise<boolean>",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, beforeNavigate: () => new Promise((r) => setTimeout(() => r(true), 300)) }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
