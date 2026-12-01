import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';
import { attachLayoutDebug } from '../../../../../packages/components/src/calendar/war-calendar-debug.js';

const source = `import { WarCalendar, attachLayoutDebug } from '@warlockcode/warui';

const calendar = new WarCalendar(host);
calendar.mount();
const debug = attachLayoutDebug(calendar);
debug.debugLayout = true;
console.log(JSON.stringify(debug.getLayoutReport(), null, 2));`;

export default {
  featureId: 'CALE-A01-F27',
  title: 'Layout debug overlay',
  description:
    'An opt-in overlay that shows region boxes, metrics and layout warnings. It sends no data anywhere.',
  expectedBehavior:
    "Turning the overlay on shows a warning badge reading 'parent height is 0, fill mode cannot resolve', along with region outlines and metrics. Clicking the fix button clears the warning. The layout report is copied as JSON.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'attachLayoutDebug',
      description:
        'Creates the overlay controller. The overlay is absolutely positioned, pointer-events none and aria-hidden; warnings are also written to the console. Import it explicitly: it is not part of the core bundle.',
      type: '(calendar, options?: { debugLayout?: boolean; info?: () => { sizingMode?: string | null; breakpoint?: string | null } }) => LayoutDebugController',
    },
    {
      kind: 'Property',
      name: 'debugLayout',
      description: 'Turns the overlay on or off.',
      type: 'boolean',
    },
    {
      kind: 'Method',
      name: 'getLayoutReport',
      description:
        'Returns the sizing mode, dimensions, breakpoint, region sizes, scroll state and warnings.',
      type: '() => LayoutReport',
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
    const stage = doc.createElement('div');
    stage.style.minBlockSize = '14rem';
    const host = doc.createElement('div');
    host.style.cssText = 'block-size:0;border:1px dashed currentColor';
    stage.append(host);
    const calendar = new WarCalendar(host, { footerContent: 'Footer' });
    calendar.mount();
    const debug = attachLayoutDebug(calendar, {
      info: () => ({ sizingMode: 'fill-parent' }),
    });
    const output = doc.createElement('pre');
    output.setAttribute('aria-label', 'Layout report');
    output.hidden = true;
    target.append(
      toggle(doc, 'debugLayout', false, (checked) => {
        debug.debugLayout = checked;
      }),
      action(doc, 'Fix parent height', () => {
        host.style.blockSize = '10rem';
        debug.refresh();
      }),
      action(doc, 'Copy layout report', () => {
        const text = JSON.stringify(debug.getLayoutReport(), null, 2);
        output.textContent = text;
        output.hidden = false;
        void doc.defaultView?.navigator.clipboard?.writeText(text).catch(() => {});
      }),
      stage,
      output,
    );
  },
} satisfies Example;