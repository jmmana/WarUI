import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, numberField, resizableBox } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'fill', minWidth: 320, maxHeight: 700 });
calendar.mount();
calendar.setOptions({ maxHeight: null });`;

export default {
  featureId: "CALE-A01-F08",
  title: "Min/max size constraints",
  description:
    "Apply minWidth, maxWidth, minHeight and maxHeight on top of any sizing mode.",
  expectedBehavior:
    "Shrinking the container below minWidth keeps the calendar at that width and overflows the parent. Growing past maxHeight caps the height. Constraints behave the same in every mode.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "minWidth / maxWidth / minHeight / maxHeight",
      description:
        "Number (px) or CSS length, applied after the sizing mode. A minimum wins over a maximum, with a warning; invalid values are ignored.",
      type: "number | string | null",
    },
    {
      kind: "Property",
      name: "sizing",
      description:
        "Any mode; constraints apply identically.",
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
    const box = resizableBox(doc, 600, 420);
    const host = doc.createElement('div');
    host.style.cssText = 'block-size:100%';
    box.append(host);
    const calendar = new WarCalendar(host, { sizing: 'fill', minWidth: 320, maxHeight: 700 });
    calendar.mount();
    const field = (label: string, key: 'minWidth' | 'maxWidth' | 'minHeight' | 'maxHeight', value: number | null) =>
      numberField(doc, label, value, (v) => calendar.setOptions({ [key]: v }));
    target.append(
      choice(doc, 'sizing', ['fixed', 'auto', 'fill', 'aspect'], 'fill', (v) =>
        calendar.setOptions({ sizing: v as 'fixed' | 'auto' | 'fill' | 'aspect' }),
      ),
      field('minWidth', 'minWidth', 320),
      field('maxWidth', 'maxWidth', null),
      field('minHeight', 'minHeight', null),
      field('maxHeight', 'maxHeight', 700),
      box,
    );
  },
} satisfies Example;
