import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', height: 300, printMode: 'auto' });
calendar.mount();
calendar.enterPrintLayout();
calendar.exitPrintLayout();`;

export default {
  featureId: "CALE-A01-F26",
  title: "Print layout shell",
  description:
    "Expand the body to its full height without scrollbars for printing, and restore it afterwards.",
  expectedBehavior:
    "The preview expands the body to full height with no scrollbars and hides the toolbar. Exiting restores the previous size and scroll position.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "enterPrintLayout / exitPrintLayout",
      description:
        "Full height, no scrollable overflow, sticky headers off; exit restores sizing and scroll position exactly.",
      type: "() => void",
    },
    {
      kind: "Property",
      name: "printMode",
      description:
        "'auto' follows the window beforeprint and afterprint events.",
      type: "'auto' | 'manual'",
    },
    {
      kind: "Property",
      name: "printHideToolbar",
      description:
        "Hides the toolbar in the print layout.",
      type: "boolean",
    },
    {
      kind: "Event",
      name: "beforeprint / afterprint",
      description:
        "Fire around the print layout.",
      type: "{}",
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
    const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', width: 640, height: 300, toolbarContent: 'Toolbar controls', initialScrollTime: '08:00' });
    calendar.mount();
    target.append(
      toggle(doc, 'Preview print layout', false, (checked) =>
        checked ? calendar.enterPrintLayout() : calendar.exitPrintLayout(),
      ),
      toggle(doc, 'Hide toolbar in print', true, (checked) => calendar.setOptions({ printHideToolbar: checked })),
      action(doc, 'Open browser print dialog', () => target.ownerDocument.defaultView?.print()),
      host,
    );
  },
} satisfies Example;
