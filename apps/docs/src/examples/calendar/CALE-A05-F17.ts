import type { Example } from '../../lib/examples.js';
import { calendarAgendaCompare } from '@warlockcode/warui';
import { choice } from '../../lib/calendar-demo.js';

const source = "import { calendarAgendaCompare } from '@warlockcode/warui';\nevents.sort(calendarAgendaCompare);";

export default {
  featureId: "CALE-A05-F17",
  title: "Ordering and Tie-Breaking Rules",
  description: "All-day first, then start, end, title and id for a deterministic order.",
  expectedBehavior: "Two events at the same time are ordered by title then id, so the list never reshuffles between renders.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAgendaCompare",
      description: "Comparator implementing the agenda ordering.",
      type: "(a, b) => number",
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
    const t = new Date(2025, 0, 6, 9);
    const list = [
      { id: '2', title: 'Standup', start: t },
      { id: '1', title: 'Standup', start: t },
      { id: '3', title: 'Holiday', start: t, allDay: true },
      { id: '4', title: 'Alpha', start: t },
    ].sort(calendarAgendaCompare);
    out.textContent = list.map((e) => `${e.title} #${e.id}${e.allDay ? ' (all day)' : ''}`).join('\n');
    target.append(out);
  },
} satisfies Example;
