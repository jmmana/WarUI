import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F15",
  title: "Reminders Field",
  description: "Reminders are stored as offset and method; duplicates and extra reminders beyond the maximum are rejected.",
  expectedBehavior: "Adding beyond maxReminders is refused; duplicate offsets give an error.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAddReminder",
      description: "Adds a reminder with validation.",
      type: "(list, reminder, maxReminders) => { list, error }",
    },
    {
      kind: "Constant",
      name: "CALENDAR_REMINDER_PRESETS",
      description: "Preset offsets in minutes.",
      type: "number[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
