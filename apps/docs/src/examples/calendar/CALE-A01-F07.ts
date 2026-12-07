import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, slider } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'aspect', aspectRatio: 1.35, aspectTarget: 'root' });
calendar.mount();
calendar.setOptions({ aspectRatio: '16/9' });`;

export default {
  featureId: "CALE-A01-F07",
  title: "Aspect-ratio sizing mode",
  description:
    "Derive the calendar height from its width with a ratio, for the whole calendar or only the grid.",
  expectedBehavior:
    "Height recalculates as the width or the ratio changes. With aspectTarget body the ratio applies to the grid and the chrome height is added on top; with root the whole calendar keeps the ratio.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "aspectRatio",
      description:
        "A positive number or a 'w/h' string. Invalid values fall back to the default with a warning.",
      type: "number | string",
    },
    {
      kind: "Property",
      name: "aspectTarget",
      description:
        "Whether the ratio applies to the whole 'root' or only to the 'body'.",
      type: "'root' | 'body'",
    },
    {
      kind: "Property",
      name: "sizing",
      description:
        "Set to 'aspect'.",
      type: "'fixed' | 'auto' | 'fill' | 'aspect'",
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
    host.style.cssText = 'inline-size:700px;max-inline-size:100%';
    const calendar = new WarCalendar(host, { sizing: 'aspect', aspectRatio: 1.35 });
    calendar.mount();
    target.append(
      slider(doc, 'aspectRatio', 0.5, 3, 1.35, (v) => calendar.setOptions({ aspectRatio: v }), 0.05),
      choice(doc, 'aspectTarget', ['root', 'body'], 'root', (v) =>
        calendar.setOptions({ aspectTarget: v as 'root' | 'body' }),
      ),
      slider(doc, 'container width', 300, 900, 700, (v) => (host.style.inlineSize = `${v}px`)),
      host,
    );
  },
} satisfies Example;
