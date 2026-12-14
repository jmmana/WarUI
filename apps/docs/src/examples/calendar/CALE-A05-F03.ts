import type { Example } from '../../lib/examples.js';
import { calendarAgendaGroups, calendarAgendaSummary, calendarAgendaTextFilter } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarAgendaGroups } from '@warlockcode/warui';\nconst groups = calendarAgendaGroups(events, { range: { start, end } });";

export default {
  featureId: "CALE-A05-F03",
  title: "Configurable Visible Range",
  description: "Only groups inside the configured range are listed.",
  expectedBehavior: "Narrowing the range removes groups outside it; the range end is exclusive.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAgendaGroups",
      description: "Groups, sorts and filters events into agenda groups for a range.",
      type: "(events, options) => WarCalendarAgendaGroup[]",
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
    let days = '14';
    const draw = () => {
      const groups = calendarAgendaGroups(events, { range: { start: range.start, end: new Date(2025, 0, 6 + Number(days)) } });
      out.textContent = groups.map((g) => `${g.key}\n` + g.events.map((e) => `  ${e.title}${e.allDay ? ' (all day)' : ''}`).join('\n')).join('\n');
    };
    target.append(choice(doc, 'days', ['3', '7', '14'], days, (v) => { days = v; draw(); }), out);
    draw();
  },
} satisfies Example;
