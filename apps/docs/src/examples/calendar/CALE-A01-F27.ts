import type { Example } from '../../lib/examples.js';
import { WarCalendar, enableLayoutDebug } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, enableLayoutDebug } from '@warlockcode/warui';

enableLayoutDebug();
const calendar = new WarCalendar(host, { sizing: 'fill', debugLayout: true });
calendar.mount();
console.log(calendar.getLayoutReport().warnings);`;

export default {
  featureId: "CALE-A01-F27",
  title: "Layout debug overlay",
  description:
    "Diagnose layout problems with an optional overlay and a plain-data layout report.",
  expectedBehavior:
    "Turning the overlay on shows a warning reading 'parent height is 0, fill mode cannot resolve' with region outlines and metrics. The fix button clears it. The report is copied as JSON.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "debugLayout",
      description:
        "Shows the overlay. It needs enableLayoutDebug() from the layout-debug module, so it is absent from bundles that do not import it.",
      type: "boolean",
    },
    {
      kind: "Method",
      name: "getLayoutReport",
      description:
        "Returns sizes, breakpoint, region heights and warnings. Makes no network requests.",
      type: "() => LayoutReport",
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
    const parent = doc.createElement('div');
    const host = doc.createElement('div');
    parent.append(host);
    let enabled = false;
    const calendar = new WarCalendar(host, { sizing: 'fill', toolbarContent: 'Toolbar' });
    const report = doc.createElement('pre');
    const refresh = () => {
      calendar.updateSize();
      report.textContent = JSON.stringify(calendar.getLayoutReport(), null, 2);
    };
    enableLayoutDebug();
    calendar.mount();
    target.append(
      toggle(doc, 'debugLayout', false, (checked) => {
        enabled = checked;
        calendar.setOptions({ debugLayout: enabled });
        calendar.flush();
        refresh();
      }),
      action(doc, 'Fix parent height', () => {
        parent.style.blockSize = '320px';
        host.style.blockSize = '100%';
        refresh();
      }),
      action(doc, 'Copy layout report', () => {
        refresh();
        void navigator.clipboard?.writeText(report.textContent ?? '');
      }),
      parent,
      report,
    );
    refresh();
  },
} satisfies Example;
