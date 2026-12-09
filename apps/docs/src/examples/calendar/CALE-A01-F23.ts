import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { view: 'week', direction: 'auto' });
calendar.mount();
parent.dir = 'rtl';
calendar.updateSize();`;

export default {
  featureId: "CALE-A01-F23",
  title: "Right-to-left layout direction",
  description:
    "Mirror the shell for right-to-left languages, with logical scroll positions.",
  expectedBehavior:
    "In RTL the toolbar order, column order and scrollbar side are mirrored, and horizontal scroll APIs use logical start values. auto follows the closest ancestor dir attribute.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "direction",
      description:
        "'ltr', 'rtl' or 'auto' (closest ancestor dir, then the document).",
      type: "'ltr' | 'rtl' | 'auto'",
    },
    {
      kind: "Method",
      name: "scrollTo / scrollToDate",
      description:
        "left is measured from the logical start edge in both directions.",
      type: "(options: { left?: number }) => void",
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
    const calendar = new WarCalendar(host, { view: 'week', sizing: 'fixed', width: 640, height: 300, toolbarContent: 'Toolbar A | B' });
    calendar.mount();
    target.append(
      choice(doc, 'direction', ['ltr', 'rtl', 'auto'], 'auto', (v) => {
        calendar.setOptions({ direction: v as 'ltr' | 'rtl' | 'auto' });
        calendar.flush();
      }),
      toggle(doc, 'Parent dir="rtl" (for auto)', false, (checked) => {
        parent.dir = checked ? 'rtl' : 'ltr';
        calendar.updateSize();
      }),
      parent,
    );
  },
} satisfies Example;
