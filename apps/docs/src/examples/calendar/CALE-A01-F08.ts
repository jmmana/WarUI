import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import {
  WarCalendarLayout,
  type SizeConstraints,
} from '../../../../../packages/components/src/calendar/war-calendar-layout.js';
import { choice, numberField } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarLayout } from '@warlockcode/warui';

const calendar = new WarCalendar(document.querySelector('#host'));
calendar.mount();

const layout = new WarCalendarLayout(calendar, {
  minWidth: 320, // px number, or '20rem'
  maxHeight: 700,
});
layout.attach();

// Remove a constraint at runtime
layout.setOptions({ minWidth: undefined });`;

type Key = keyof SizeConstraints;

export default {
  featureId: 'CALE-A01-F08',
  title: 'Min/max size constraints',
  description:
    'Applies minWidth, maxWidth, minHeight and maxHeight on top of the sizing mode so extreme containers never produce an unusable layout.',
  expectedBehavior:
    'Shrinking the container below minWidth keeps the calendar at 320px and shows horizontal overflow in the parent, which can be scrolled with the keyboard. Growing past maxHeight caps the height. Constraints are applied after the sizing calculation; in aspect mode a constraint wins and the ratio is relaxed. Only the fill and aspect modes are available in this demo.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'minWidth / maxWidth / minHeight / maxHeight',
      description:
        'A non-negative px number or a "px"/"rem" string. null or undefined removes the constraint, also at runtime. When min is greater than max, min wins and a warning is logged.',
      type: 'number | string | null | undefined',
    },
    {
      kind: 'Method',
      name: 'setOptions',
      description:
        'Merges options and re-evaluates immediately. Invalid values are ignored with a warning.',
      type: '(options: WarCalendarLayoutOptions) => void',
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
    const box = doc.createElement('div');
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Resizable calendar container');
    box.style.cssText =
      'inline-size:600px;block-size:500px;resize:both;overflow:auto;border:1px dashed currentColor';
    const calendar = new WarCalendar(box, {
      toolbarContent: 'Toolbar',
      footerContent: 'Footer',
    });
    calendar.mount();
    const layout = new WarCalendarLayout(calendar, {
      sizing: 'fill',
      minWidth: 320,
      maxHeight: 700,
    });
    layout.attach();

    const constraint = (key: Key, value: number | undefined) =>
      numberField(doc, key, value, (next) => {
        const change: SizeConstraints = {};
        change[key] = next;
        layout.setOptions(change);
      });

    target.append(
      choice(doc, 'sizing', ['fill', 'aspect'] as const, 'fill', (sizing) =>
        layout.setOptions({ sizing }),
      ),
      constraint('minWidth', 320),
      constraint('maxWidth', undefined),
      constraint('minHeight', undefined),
      constraint('maxHeight', 700),
      box,
    );
  },
} satisfies Example;