import type { Example } from '../../lib/examples.js';
import { calendarAgendaGroups, calendarAgendaSummary, calendarAgendaTextFilter } from '@warlockcode/warui';
import { toggle } from '../../lib/calendar-demo.js';

const source = "import { calendarAgendaGroups } from '@warlockcode/warui';\nconst groups = calendarAgendaGroups(events, { range, showEmptyGroups: true });";

export default {
  featureId: "CALE-A05-F09",
  title: "Show or Hide Empty Groups",
  description: "Optionally keep groups that have no events.",
  expectedBehavior: "With showEmptyGroups every day of the range is listed; without it only days with events appear.",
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
    let show = false;
    const draw = () => {
      const groups = calendarAgendaGroups(events, { range, showEmptyGroups: show });
      out.textContent = groups.map((g) => `${g.key}\n` + g.events.map((e) => `  ${e.title}${e.allDay ? ' (all day)' : ''}`).join('\n')).join('\n');
    };
    target.append(toggle(doc, 'showEmptyGroups', show, (v) => { show = v; draw(); }), out);
    draw();
  },
} satisfies Example;
