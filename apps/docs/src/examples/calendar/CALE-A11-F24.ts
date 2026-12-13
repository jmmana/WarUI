import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { direction: 'rtl' });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F24",
  title: "Theming tokens and RTL for events",
  description: "Event visuals are driven by documented tokens, and RTL mirrors the cascade and the continuation indicators.",
  expectedBehavior: "Overrides change radius, padding and borders; in RTL the cascade starts on the right.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Constant",
      name: "CALENDAR_EVENT_TOKENS",
      description: "Documented tokens with defaults.",
      type: "Record<string, string>",
    },
    {
      kind: "Function",
      name: "calendarEventTokenVars",
      description: "Merges overrides over the defaults.",
      type: "(overrides) => Record<string, string>",
    },
    {
      kind: "Function",
      name: "calendarCascadeOffset",
      description: "Cascade offset from the logical start side.",
      type: "(index, step, rtl) => { side, offset }",
    },
    {
      kind: "Function",
      name: "calendarContrastRatio",
      description: "WCAG contrast between two colours.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ direction: 'rtl' }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
