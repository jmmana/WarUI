import type { Example } from '../../lib/examples.js';
import { WarCalendar, registerSourceAdapter } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `registerSourceAdapter('static-week', (options, range) => rows);
new WarCalendar(host, { eventSources: [{ adapter: 'static-week' }] });`;

export default {
  featureId: "CALE-A09-F27",
  title: "Custom source adapter registration",
  description: "registerSourceAdapter adds a named loader that sources reference with adapter.",
  expectedBehavior: "The calendar loads events through the registered adapter and passes its adapterOptions.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Function", name: "registerSourceAdapter(name, adapter)", type: "void", description: "Registers (range, options) => events." },
    { kind: "Property", name: "adapter / adapterOptions", type: "string / unknown", description: "Select the adapter and its settings." },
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
    const d = new Date(); const day = (n: number, t = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${t}`; };
    registerSourceAdapter('demo-titles', (options, range) => (options as string[]).map((title, i) => ({ id: `ad${i}`, title, start: new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + 8 + i * 2, 9) })));
    mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'adapter', adapter: 'demo-titles', adapterOptions: ['Adapter A', 'Adapter B', 'Adapter C'] }] }));
    void day;
  },
} satisfies Example;
