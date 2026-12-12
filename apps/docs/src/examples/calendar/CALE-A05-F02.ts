import type { Example } from '../../lib/examples.js';
import { calendarAgendaGroups, calendarAgendaSummary, calendarAgendaTextFilter } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarAgendaGroups } from '@warlockcode/warui';\nconst groups = calendarAgendaGroups(events, { range, groupBy: 'week', firstDay: 1 });";

export default {
  featureId: "CALE-A05-F02",
  title: "Group By Day, Week or Month",
  description: "Agenda groups keyed by day, week or month.",
  expectedBehavior: "Switching groupBy regroups the same events; groups are chronological.",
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
    let groupBy = 'day';
    const draw = () => {
      const groups = calendarAgendaGroups(events, { range, groupBy: groupBy as 'day', firstDay: 1 });
      out.textContent = groups.map((g) => `${g.key}\n` + g.events.map((e) => `  ${e.title}${e.allDay ? ' (all day)' : ''}`).join('\n')).join('\n');
    };
    target.append(choice(doc, 'groupBy', ['day', 'week', 'month'], groupBy, (v) => { groupBy = v; draw(); }), out);
    draw();
  },
} satisfies Example;
