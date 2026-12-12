import type { Example } from '../../lib/examples.js';
import { calendarSecondaryAxisLabels, calendarSwapPrimaryZone } from '@warlockcode/warui';
import { choice } from '../../lib/calendar-demo.js';

const source = "import { calendarSecondaryAxisLabels } from '@warlockcode/warui';\nconst labels = calendarSecondaryAxisLabels(new Date(), 'Europe/London', [{ timeZone: 'America/New_York', label: 'NYC' }, { timeZone: 'Asia/Tokyo' }]);";

export default {
  featureId: "CALE-A03-F24",
  title: "Secondary Time-Zone Axis",
  description: "Extra axis labels showing the same instants in other time zones.",
  expectedBehavior: "Each row shows the wall-clock time in every secondary zone with a date tag when the day differs; swapping makes a secondary zone primary.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarSecondaryAxisLabels",
      description: "Labels for an instant in each secondary zone.",
      type: "(instant, primaryTimeZone, zones) => WarCalendarSecondaryAxisLabel[]",
    },
    {
      kind: "Function",
      name: "calendarSwapPrimaryZone",
      description: "Swaps the primary zone with a secondary one.",
      type: "(primary, zones, index) => { primary: string; zones: WarCalendarSecondaryZone[] }",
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
    out.setAttribute('aria-label', 'Axis');
    let state = { primary: 'Europe/London', zones: [{ timeZone: 'America/New_York', label: 'NYC' }, { timeZone: 'Asia/Tokyo' }] };
    const draw = () => {
      const rows = [8, 12, 18, 22].map((h) => {
        const labels = calendarSecondaryAxisLabels(new Date(Date.UTC(2025, 0, 15, h)), state.primary, state.zones);
        return `${String(h).padStart(2, '0')}:00 ` + labels.map((l) => `${l.label} ${l.time}${l.dateTag ? ` (${l.dateTag})` : ''}`).join(' | ');
      });
      out.textContent = `Primary: ${state.primary}\n${rows.join('\n')}`;
    };
    const swap = doc.createElement('button');
    swap.textContent = 'Swap primary with first secondary';
    swap.addEventListener('click', () => { state = calendarSwapPrimaryZone(state.primary, state.zones, 0); draw(); });
    target.append(swap, out);
    draw();
  },
} satisfies Example;
