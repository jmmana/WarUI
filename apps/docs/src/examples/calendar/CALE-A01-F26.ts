import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';
import { createPrintLayout } from '../../../../../packages/components/src/calendar/war-calendar-print.js';

const source = `import { WarCalendar, createPrintLayout } from '@warlockcode/warui';

const calendar = new WarCalendar(host);
calendar.mount();
const print = createPrintLayout(calendar, { printMode: 'auto', hideToolbar: true });
print.enterPrintLayout(); // preview
print.exitPrintLayout();  // restores sizing and scroll position`;

export default {
  featureId: 'CALE-A01-F26',
  title: 'Print layout shell',
  description:
    'Expand a fixed-height calendar to its full content height with no scroll containers for printing.',
  expectedBehavior:
    'The preview expands the body to full height with no scrollbars and hides the toolbar controls. Exiting restores the previous size and scroll position.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPrintLayout',
      description:
        "Creates a controller. printMode 'auto' follows the window beforeprint/afterprint events; 'manual' (default) only reacts to explicit calls.",
      type: "(calendar, options?: { printMode?: 'auto' | 'manual'; hideToolbar?: boolean }) => PrintLayoutController",
    },
    {
      kind: 'Method',
      name: 'enterPrintLayout',
      description:
        'Removes scrollable overflow, uses automatic heights and hides the toolbar. Dispatches a non-bubbling beforeprint event on the host. Returns false if already active or not mounted.',
      type: '() => boolean',
    },
    {
      kind: 'Method',
      name: 'exitPrintLayout',
      description:
        'Restores the recorded style attributes and scroll offsets and dispatches afterprint on the host.',
      type: '() => boolean',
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
    const host = doc.createElement('div');
    host.style.cssText =
      'block-size:220px;overflow:auto;border:1px solid currentColor';
    const filter = doc.createElement('button');
    filter.type = 'button';
    filter.textContent = 'Filter';
    const rows = doc.createElement('div');
    rows.style.blockSize = '400px';
    rows.textContent = 'Schedule rows';
    const calendar = new WarCalendar(host, {
      toolbarContent: filter,
      footerContent: rows,
    });
    calendar.mount();
    const print = createPrintLayout(calendar, {
      printMode: 'auto',
      hideToolbar: true,
    });
    target.append(
      toggle(doc, 'Preview print layout', false, (checked) => {
        if (checked) print.enterPrintLayout();
        else print.exitPrintLayout();
      }),
      toggle(doc, 'Hide toolbar in print', true, (checked) =>
        print.setHideToolbar(checked),
      ),
      action(doc, 'Open browser print dialog', () => doc.defaultView?.print()),
      host,
    );
  },
} satisfies Example;