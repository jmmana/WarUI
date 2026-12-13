import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { titleAction: 'datePicker', pickerGranularity: 'day' });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F10",
  title: "Jump-to-Date Popover from Title",
  description: "The title opens a mini date picker popover.",
  expectedBehavior: "Clicking the title opens a dialog; picking a date navigates and closes it; Escape closes without navigation.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "titleAction",
      description: "Turns the title into a button that opens the popover.",
      type: "'none' | 'datePicker'",
    },
    {
      kind: "Option",
      name: "pickerGranularity",
      description: "What the popover picks.",
      type: "'day' | 'month' | 'year'",
    },
    {
      kind: "Option",
      name: "closeOnSelect",
      description: "Closes the popover after a pick.",
      type: "boolean",
    },
    {
      kind: "Method",
      name: "jumpPickerOpen",
      description: "Opens the popover.",
      type: "() => void",
    },
    {
      kind: "Method",
      name: "jumpPickerClose",
      description: "Closes the popover.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ titleAction: 'datePicker', pickerGranularity: 'day' }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Open picker', () => calendar.jumpPickerOpen()),
    );

  },
} satisfies Example;
