import type { Example } from '../../lib/examples.js';
// TODO: import from '@warlockcode/warui' once the package index exports WarCalendarShell.
import {
  WarCalendarShell,
  type WarCalendarDirection,
} from '../../../../../packages/components/src/calendar/war-calendar-shell.js';
import { choice, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendarShell } from '@warlockcode/warui';

const calendar = new WarCalendarShell(host, { direction: 'auto' });
calendar.mount();
calendar.setOptions({ direction: 'rtl' });
console.log(calendar.resolvedDirection); // 'rtl'`;

export default {
  featureId: 'CALE-A01-F23',
  title: 'Right-to-left layout direction',
  description:
    "Mirror the calendar shell for right-to-left languages. Direction can be set explicitly or follow the closest ancestor dir attribute with 'auto'.",
  expectedBehavior:
    "The calendar root gets a dir attribute matching the resolved direction. In RTL the toolbar order and layout are mirrored. 'auto' follows the closest ancestor dir attribute, so toggling the parent dir changes the calendar. The shell styles only use logical properties.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'direction',
      description:
        "'ltr', 'rtl' or 'auto' (default). 'auto' uses the closest ancestor dir attribute and falls back to the computed direction. Changes apply at runtime.",
      type: "'ltr' | 'rtl' | 'auto'",
    },
    {
      kind: 'Property',
      name: 'resolvedDirection',
      description: 'The effective direction applied to the calendar root.',
      type: "'ltr' | 'rtl'",
    },
    {
      kind: 'Function',
      name: 'inlineStartToScrollLeft',
      description:
        'Converts a distance from the inline start into a scrollLeft value (negative in RTL). scrollLeftToInlineStart is the inverse.',
      type: "(offset: number, direction: 'ltr' | 'rtl') => number",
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
    const wrapper = doc.createElement('div');
    wrapper.dir = 'ltr';
    const host = doc.createElement('div');
    wrapper.append(host);

    const toolbar = doc.createElement('div');
    for (const label of ['Previous', 'Next']) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = label;
      toolbar.append(button);
    }
    const calendar = new WarCalendarShell(host, {
      direction: 'ltr',
      toolbarContent: toolbar,
    });
    calendar.mount();

    const status = doc.createElement('output');
    const update = () => {
      status.textContent = `Resolved direction: ${calendar.resolvedDirection}`;
    };
    update();

    target.append(
      choice(doc, 'direction', ['ltr', 'rtl', 'auto'], 'ltr', (value) => {
        calendar.setOptions({ direction: value as WarCalendarDirection });
        update();
      }),
      toggle(doc, 'Parent dir="rtl" (used by auto)', false, (checked) => {
        wrapper.dir = checked ? 'rtl' : 'ltr';
        update();
      }),
      status,
      wrapper,
    );
  },
} satisfies Example;