import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker', pickerMode: 'range' });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F16",
  title: "Range with Start and End Times",
  description: "Range picking whose ends combine with times via calendarCombineDateTime.",
  expectedBehavior: "Pick two days; combine each end with an HH:MM time.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "pickerMode",
      description: "single, multiple, range or week.",
      type: "'single' | 'multiple' | 'range' | 'week'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker', pickerMode: 'range' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
