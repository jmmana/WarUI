import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A10-F11",
  title: "Edit-scope prompt: this / this and following / all",
  description: "Editing a recurring event asks which occurrences change; only allowed scopes are offered.",
  expectedBehavior: "The prompt lists the allowed scopes; Cancel leaves the series untouched.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarApplyScopedEdit",
      description: "Applies an edit with a scope; null when cancelled or not allowed.",
      type: "(series, originalStart, scope, patch, allowed?) => result | null",
    },
    {
      kind: "Function",
      name: "buildCalendarScopePrompt",
      description: "Builds the dialog.",
      type: "(doc, scopes, handlers, labels?) => HTMLElement",
    },
    {
      kind: "Function",
      name: "calendarResolveEditScope",
      description: "Applies the beforeRecurringEdit decision.",
      type: "(before, allowed?) => scope | cancel | prompt",
    },
    {
      kind: "Option",
      name: "allowedEditScopes",
      description: "Scopes the prompt may list.",
      type: "WarCalendarEditScope[]",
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
