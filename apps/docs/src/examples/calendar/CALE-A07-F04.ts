import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker' });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F04",
  title: "Controlled Picker Value",
  description: "The host sets the value programmatically.",
  expectedBehavior: "setPickerValue replaces the selection and the grid updates.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "setPickerValue",
      description: "Sets the value.",
      type: "(value: string[]) => void",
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
