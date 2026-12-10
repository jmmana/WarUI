import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, action } from '../../lib/calendar-demo.js';

const source = "calendar.setOptions({ theme: 'dark' });";

export default {
  featureId: "CALE-A19-F05",
  title: "Runtime theme switching API",
  description: "setOptions({ theme }) switches the theme without re-rendering the grid.",
  expectedBehavior: "Switching the theme keeps the scroll position, selection and focus.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "setOptions({ theme, tokens })", type: "void", description: "Switch theme at runtime." },
    { kind: "Attribute", name: "data-theme", type: "string", description: "Current theme on the root." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents() }));
    for (const theme of ['light', 'dark', 'auto'] as const) target.append(action(doc, theme, () => calendar.setOptions({ theme })));
  },
} satisfies Example;
