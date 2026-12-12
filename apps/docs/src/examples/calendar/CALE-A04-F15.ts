import type { Example } from '../../lib/examples.js';
import { calendarResolveViewOptions } from '@warlockcode/warui';

const source = "import { calendarResolveViewOptions } from '@warlockcode/warui';\nconst out = calendarResolveViewOptions({ sprint: { base: 'year', options: { title: 'Sprint' } } }, 'sprint', { title: 'Global' }, { year: { title: 'Year' } });\nconsole.log(out);";

export default {
  featureId: "CALE-A04-F15",
  title: "Per-View and Per-Type Overrides",
  description: "Overrides by view type or view key.",
  expectedBehavior: "The view key wins over the type, which wins over the global option.",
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
      const result = calendarResolveViewOptions({ sprint: { base: 'year', options: { title: 'Sprint' } } }, 'sprint', { title: 'Global' }, { year: { title: 'Year' } });
      out.textContent = JSON.stringify(result);
    target.append(out);
  },
} satisfies Example;
