import type { Example } from '../../lib/examples.js';
// TODO: import from '@warlockcode/warui' once the package index exports WarCalendarShell.
import { WarCalendarShell } from '../../../../../packages/components/src/calendar/war-calendar-shell.js';
import { action, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendarShell } from '@warlockcode/warui';

// tabB is display:none when the calendar is mounted.
const calendar = new WarCalendarShell(tabB, { deferLayoutWhenHidden: true });
calendar.on('layoutdeferred', () => console.log('deferred'));
calendar.on('firstpaint', ({ deferred }) => console.log('first paint', deferred));
calendar.mount();   // logs "deferred"; no layout is performed

tabB.hidden = false; // the first frame with a non-zero size logs "first paint true"
calendar.updateSize(); // re-measure on demand`;

export default {
  featureId: 'CALE-A01-F24',
  title: 'Mounting in hidden containers',
  description:
    'Mount the calendar inside a display:none container, such as an inactive tab, and defer layout until the container becomes visible.',
  expectedBehavior:
    'With deferLayoutWhenHidden on, the log shows layoutdeferred at mount and firstpaint (deferred: true) when Tab B opens, and the calendar renders then. With the option off, the calendar mounts immediately while hidden and firstpaint (deferred: false) is logged at mount. While deferred the calendar is not in the DOM or the accessibility tree, and revealing it does not move focus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'deferLayoutWhenHidden',
      description:
        'Default true. When the host has no layout box at mount, no layout is performed until it becomes visible. Destroying (unmount) before that cancels the wait.',
      type: 'boolean',
    },
    {
      kind: 'Event',
      name: 'layoutdeferred',
      description: 'Emitted at mount when layout was deferred. Detail: { reason: "hidden" }.',
      type: '{ reason: "hidden" }',
    },
    {
      kind: 'Event',
      name: 'firstpaint',
      description:
        'Emitted after the first layout. deferred is true when layout waited for the container.',
      type: '{ deferred: boolean }',
    },
    {
      kind: 'Method',
      name: 'updateSize',
      description:
        'Re-measures the container: reveals a deferred calendar if the container is visible, otherwise performs one synchronous layout pass.',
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
    const panelA = doc.createElement('div');
    panelA.textContent = 'Tab A content';
    const panelB = doc.createElement('div');
    panelB.hidden = true;
    const host = doc.createElement('div');
    panelB.append(host);

    const calendar = new WarCalendarShell(host);
    const log = eventLog(doc);
    calendar.on('layoutdeferred', ({ reason }) =>
      log.write(`layoutdeferred: ${reason}`),
    );
    calendar.on('firstpaint', ({ deferred }) =>
      log.write(`firstpaint (deferred: ${deferred})`),
    );
    calendar.mount();

    const show = (tab: 'A' | 'B') => {
      panelA.hidden = tab !== 'A';
      panelB.hidden = tab !== 'B';
    };

    target.append(
      action(doc, 'Show Tab A', () => show('A')),
      action(doc, 'Show Tab B', () => show('B')),
      action(doc, 'updateSize()', () => {
        log.write('updateSize()');
        calendar.updateSize();
      }),
      toggle(doc, 'deferLayoutWhenHidden', true, (checked) => {
        calendar.unmount();
        calendar.setOptions({ deferLayoutWhenHidden: checked });
        log.write(`deferLayoutWhenHidden: ${checked}; remounting`);
        calendar.mount();
      }),
      panelA,
      panelB,
      log.element,
    );
  },
} satisfies Example;