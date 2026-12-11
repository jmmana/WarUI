import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker' });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F02",
  title: "Picker Attached to an Input",
  description: "The picker element mounts in any host, such as a popup.",
  expectedBehavior: "Mount it inside a popover host; value comes from getPickerValue.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "getPickerValue",
      description: "Committed value as YYYY-MM-DD strings.",
      type: "() => string[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
