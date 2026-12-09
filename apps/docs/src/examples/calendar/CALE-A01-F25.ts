import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, readout } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

WarCalendar.development = true;
const a = new WarCalendar(hostA, { idPrefix: 'cal' });
const b = new WarCalendar(hostB, { idPrefix: 'cal' });
a.mount();
b.mount();
console.log(a.instanceId, b.instanceId, WarCalendar.instances.length);`;

export default {
  featureId: "CALE-A01-F25",
  title: "Multiple instance isolation",
  description:
    "Run several calendars on one page without shared state, events or duplicate ids.",
  expectedBehavior:
    "Actions on one instance never affect the others. The duplicate id checker always reports 0. Removing an instance leaves the others working.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "instanceId",
      description:
        "Unique per page: the idPrefix plus a counter, even for equal prefixes.",
      type: "string",
    },
    {
      kind: "Property",
      name: "idPrefix",
      description:
        "Prefix of every generated DOM id.",
      type: "string",
    },
    {
      kind: "Property",
      name: "WarCalendar.instances",
      description:
        "Live instances (development mode only).",
      type: "readonly WarCalendar[]",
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
    WarCalendar.development = true;
    const grid = doc.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.5rem';
    const check = readout(doc, 'Duplicate ids');
    const cals: WarCalendar[] = [];
    const modes = ['auto', 'fixed', 'fill', 'aspect'] as const;
    const verify = () => {
      const ids = [...doc.querySelectorAll('[id]')].map((e) => e.id);
      check.set(`${ids.length - new Set(ids).size} (${cals.length} instances)`);
    };
    const add = () => {
      const cell = doc.createElement('div');
      cell.style.cssText = 'block-size:260px;overflow:auto;border:1px solid currentColor';
      const host = doc.createElement('div');
      host.style.blockSize = '100%';
      cell.append(host);
      grid.append(cell);
      const cal = new WarCalendar(host, {
        idPrefix: 'demo',
        sizing: modes[cals.length % 4],
        width: 240,
        height: 240,
        view: cals.length % 2 ? 'week' : 'month',
      });
      cal.mount();
      cal.on('destroy', () => cell.remove());
      cals.push(cal);
      verify();
    };
    for (let i = 0; i < 4; i += 1) add();
    target.append(
      action(doc, 'Add instance', add),
      action(doc, 'Remove random instance', () => {
        const [cal] = cals.splice(Math.floor(Math.random() * cals.length), 1);
        cal?.destroy();
        verify();
      }),
      action(doc, 'Scroll one instance', () => cals[0]?.scrollToTime('12:00')),
      check.element,
      grid,
    );
  },
} satisfies Example;
