import type { Example } from '../../lib/examples.js';
import { calendarAgendaGroups, calendarAgendaSummary, calendarAgendaTextFilter } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarAgendaGroups, calendarAgendaTextFilter } from '@warlockcode/warui';\nconst groups = calendarAgendaGroups(events, { range, filter: calendarAgendaTextFilter('rev') });";

export default {
  featureId: "CALE-A05-F19",
  title: "Filtering Within the Agenda",
  description: "A predicate or text filter removes events and empties groups.",
  expectedBehavior: "Typing in the box keeps only matching events; groups without matches disappear.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAgendaGroups",
      description: "Groups, sorts and filters events into agenda groups for a range.",
      type: "(events, options) => WarCalendarAgendaGroup[]",
    },
    {
      kind: "Function",
      name: "calendarAgendaTextFilter",
      description: "Case-insensitive title filter.",
      type: "(query) => (event) => boolean",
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
    const input = doc.createElement('input');
    input.type = 'search';
    input.setAttribute('aria-label', 'Filter');
    const draw = () => {
      const groups = calendarAgendaGroups(events, { range, filter: calendarAgendaTextFilter(input.value) });
      out.textContent = groups.map((g) => `${g.key}\n` + g.events.map((e) => `  ${e.title}${e.allDay ? ' (all day)' : ''}`).join('\n')).join('\n');
    };
    input.addEventListener('input', draw);
    target.append(input, out);
    draw();
  },
} satisfies Example;
