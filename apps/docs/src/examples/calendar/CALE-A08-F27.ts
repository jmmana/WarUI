import type { Example } from '../../lib/examples.js';
import { calendarNavToQuery, calendarNavFromQuery } from '@warlockcode/warui';

const source = "import { calendarNavToQuery, calendarNavFromQuery } from '@warlockcode/warui';\nconsole.log(calendarNavToQuery({ date: new Date(2026, 2, 11), view: 'week' }), calendarNavFromQuery('date=2026-03-11&view=week', ['month', 'week']));";

export default {
  featureId: "CALE-A08-F27",
  title: "URL Deep Linking of Navigation State",
  description: "Date and view round-trip through URL query parameters.",
  expectedBehavior: "Bad dates and unknown views are ignored.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarNavToQuery",
      description: "Query string for the state.",
      type: "(state, keys?) => string",
    },
    {
      kind: 'Function',
      name: "calendarNavFromQuery",
      description: "State from a query string.",
      type: "(query, allowedViews, keys?) => Partial<state>",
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
    out.setAttribute('aria-label', 'Result');
      out.textContent = JSON.stringify(calendarNavToQuery({ date: new Date(2026, 2, 11), view: 'week' }), calendarNavFromQuery('date=2026-03-11&view=week', ['month', 'week']));
    target.append(out);
  },
} satisfies Example;
