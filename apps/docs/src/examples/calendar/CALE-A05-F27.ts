import type { Example } from '../../lib/examples.js';
import { calendarAgendaGroups, calendarAgendaSummary, calendarAgendaTextFilter } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarAgendaGroups, calendarAgendaSummary } from '@warlockcode/warui';\nconst summaries = calendarAgendaGroups(events, { range }).map(calendarAgendaSummary);";

export default {
  featureId: "CALE-A05-F27",
  title: "Group Summaries",
  description: "Per-group count, all-day count and total timed minutes for headers.",
  expectedBehavior: "Each group header shows event count and total scheduled time, clipped to the group.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAgendaSummary",
      description: "Summary of a group's events.",
      type: "(group) => { count: number; allDay: number; minutes: number }",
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
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Agenda');
    const events = [
      { id: 'h', title: 'Holiday', start: new Date(2025, 0, 6), end: new Date(2025, 0, 7), allDay: true },
      { id: 'a', title: 'Standup', start: new Date(2025, 0, 6, 9), end: new Date(2025, 0, 6, 9, 30) },
      { id: 'c', title: 'Conference', start: new Date(2025, 0, 8), end: new Date(2025, 0, 11), allDay: true },
      { id: 'r', title: 'Review', start: new Date(2025, 0, 14, 14), end: new Date(2025, 0, 14, 16) },
    ];
    const range = { start: new Date(2025, 0, 6), end: new Date(2025, 0, 20) };
    const groups = calendarAgendaGroups(events, { range });
    out.textContent = groups.map((g) => { const s = calendarAgendaSummary(g); return `${g.key}: ${s.count} events, ${s.allDay} all-day, ${s.minutes} min`; }).join('\n');
    target.append(out);
  },
} satisfies Example;
