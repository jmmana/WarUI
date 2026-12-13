import type { Example } from '../../lib/examples.js';
import { calendarResolveViewOptions } from '@warlockcode/warui';

const source = "import { calendarResolveViewOptions } from '@warlockcode/warui';\nconst out = calendarResolveViewOptions({ sprint: { base: 'timeGrid', options: { slotMinutes: 15 } } }, 'sprint', { density: 'compact' });\nconsole.log(out);";

export default {
  featureId: "CALE-A04-F14",
  title: "View Inheritance from Base Types",
  description: "Custom views inherit a base and override only what differs.",
  expectedBehavior: "Options resolve global, then type, then view.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: "calendarResolveViewOptions",
      description: "Resolves layered view options.",
      type: "(views, name, global?, typeOverrides?) => Record",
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
      const result = calendarResolveViewOptions({ sprint: { base: 'timeGrid', options: { slotMinutes: 15 } } }, 'sprint', { density: 'compact' });
      out.textContent = JSON.stringify(result);
    target.append(out);
  },
} satisfies Example;
