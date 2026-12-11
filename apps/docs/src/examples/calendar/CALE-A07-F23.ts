import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: 'picker', pickerCommit: 'apply' });\ncalendar.mount();";

export default {
  featureId: "CALE-A07-F23",
  title: "Picker Programmatic Methods",
  description: "Set, clear, apply and cancel from code.",
  expectedBehavior: "Buttons drive setPickerValue, clearPicker, applyPicker and cancelPicker.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "clearPicker",
      description: "Clears the value.",
      type: "() => void",
    },
    {
      kind: "Method",
      name: "applyPicker",
      description: "Commits the pending value.",
      type: "() => void",
    },
    {
      kind: "Method",
      name: "cancelPicker",
      description: "Drops the pending value.",
      type: "() => void",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: 'picker', pickerCommit: 'apply' }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
