import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, weekNumbers: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F24",
  title: "Custom Week Number Provider",
  description: "A provider function supplies week labels, sync or async, with a safe fallback.",
  expectedBehavior: "Provider values replace the default labels; null or errors fall back.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarWeekLabels",
      description: "Resolve labels.",
      type: "(weekStarts, provider, fallback) => Promise<string[]>",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, weekNumbers: true }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
