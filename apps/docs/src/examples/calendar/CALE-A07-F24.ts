import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker', pickerMin: '2026-01-01', pickerMax: '2026-12-31' });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F24",
  title: "Picker Validation State",
  description: "Disabled and limited dates mark cells aria-disabled.",
  expectedBehavior: "Out-of-range days are not selectable.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "pickerMin",
      description: "Earliest pickable date.",
      type: "string | null",
    },
    {
      kind: "Option",
      name: "pickerMax",
      description: "Latest pickable date.",
      type: "string | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker', pickerMin: '2026-01-01', pickerMax: '2026-12-31' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
