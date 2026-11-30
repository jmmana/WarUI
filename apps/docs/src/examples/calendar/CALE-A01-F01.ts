import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(document.querySelector('#host'));
calendar.mount();
console.log(calendar.defaults);
calendar.unmount();`;

export default {
  featureId: 'CALE-A01-F01',
  title: 'Minimal calendar mount',
  description:
    'Mount a WarCalendar into a host element with no options and get a default month view.',
  expectedBehavior:
    'Mount renders the month of the current date inside the host. The JSON panel lists every resolved default. Unmount removes all calendar DOM and the host returns to its empty outline.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'new WarCalendar',
      description:
        'Creates an unmounted calendar for an element or a selector. Throws a descriptive error for null or unmatched targets. Existing children of the host are preserved.',
      type: '(el: HTMLElement | string, options?: WarCalendarOptions) => WarCalendar',
    },
    {
      kind: 'Method',
      name: 'mount',
      description:
        'Renders one root with class war-calendar (role region, aria-label "Calendar"). A second call is ignored and warns once in development mode.',
      type: '() => void',
    },
    {
      kind: 'Method',
      name: 'unmount',
      description: 'Removes the calendar root and all of its DOM.',
      type: '() => void',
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
      'min-block-size:8rem;border:2px dashed currentColor;padding:0.5rem';
    const calendar = new WarCalendar(host);
    const json = doc.createElement('pre');
    json.setAttribute('aria-label', 'Resolved defaults');
    json.hidden = true;
    json.textContent = JSON.stringify(calendar.defaults, null, 2);
    target.append(
      action(doc, 'Mount', () => calendar.mount()),
      action(doc, 'Unmount', () => calendar.unmount()),
      toggle(doc, 'Show resolved defaults', false, (checked) => {
        json.hidden = !checked;
      }),
      host,
      json,
    );
  },
} satisfies Example;