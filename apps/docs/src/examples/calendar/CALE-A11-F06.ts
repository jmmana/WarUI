import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { eventContent: (ctx) => `# ${ctx.event.title}` });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F06",
  title: "Event Content Template",
  description: "Replace the inner content of an event.",
  expectedBehavior: "The callback output replaces the default time and title.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventContent",
      description: "Custom content.",
      type: "(context) => string | Node",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ eventContent: (ctx) => `# ${ctx.event.title}` }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
