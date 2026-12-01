import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import {
  DEFAULT_BREAKPOINTS,
  WarCalendarLayout,
} from '../../../../../packages/components/src/calendar/war-calendar-layout.js';
import { action, eventLog } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarLayout } from '@warlockcode/warui';

const calendar = new WarCalendar(document.querySelector('#host'));
calendar.mount();

const layout = new WarCalendarLayout(calendar, {
  breakpoints: { xs: 0, sm: 480, md: 900 },
});
layout.on('breakpointchange', ({ previous, current }) => {
  console.log(previous, '->', current);
});
layout.attach();

console.log(layout.activeBreakpoint); // also data-breakpoint and war-calendar--bp-<name>`;

export default {
  featureId: 'CALE-A01-F09',
  title: 'Responsive breakpoint definitions',
  description:
    'Named width breakpoints evaluated against the calendar width, exposed as a data attribute, a CSS class and an event.',
  expectedBehavior:
    'Resizing across a threshold updates the badge, the data-breakpoint attribute and the event log once per crossing. Editing the table re-evaluates immediately. Duplicate names are rejected with an error and the previous table stays active.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'breakpoints',
      description:
        'An object ({ sm: 480 }) or an array ([{ name, minWidth }]). Min-width semantics, inclusive; the largest match wins. Unsorted input is sorted by width, duplicate names throw, and an empty definition yields one implicit "default" breakpoint. Defaults: xs 0, sm 480, md 768, lg 1024.',
      type: 'Record<string, number> | { name: string; minWidth: number }[]',
    },
    {
      kind: 'Property',
      name: 'activeBreakpoint',
      description:
        'Name of the active breakpoint. Mirrored by the data-breakpoint attribute and the war-calendar--bp-<name> class on the root.',
      type: 'string | undefined',
    },
    {
      kind: 'Event',
      name: 'breakpointchange',
      description:
        'Fires only when the active breakpoint actually changes, never on plain resizes and not for the first evaluation. Focus is not moved and nothing is announced.',
      type: "(type: 'breakpointchange', listener: (detail: { previous: string; current: string; width: number }) => void) => () => void",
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
    box.style.cssText =
      'inline-size:600px;resize:horizontal;overflow:auto;border:1px dashed currentColor';
    const calendar = new WarCalendar(box, { footerContent: 'Footer' });
    calendar.mount();
    const layout = new WarCalendarLayout(calendar, { sizing: 'fill' });
    const log = eventLog(doc);

    const badge = doc.createElement('output');
    badge.setAttribute('aria-label', 'Active breakpoint');
    badge.style.cssText = 'display:block;font-size:2rem;font-weight:bold';
    const message = doc.createElement('p');
    message.setAttribute('role', 'alert');
    const showBadge = () => {
      badge.textContent = layout.activeBreakpoint ?? '';
    };
    layout.on('breakpointchange', ({ previous, current, width }) => {
      log.write(`breakpointchange: ${previous} -> ${current} at ${Math.round(width)}px`);
      showBadge();
    });
    layout.attach();
    showBadge();

    let rows = DEFAULT_BREAKPOINTS.map((b) => ({ name: b.name, minWidth: b.minWidth }));
    const tbody = doc.createElement('tbody');
    const applyRows = () => {
      try {
        layout.setOptions({ breakpoints: rows });
        message.textContent = '';
      } catch (error) {
        message.textContent = error instanceof Error ? error.message : String(error);
      }
      showBadge();
    };
    const buildRows = () => {
      tbody.replaceChildren();
      rows.forEach((row, index) => {
        const name = doc.createElement('input');
        name.type = 'text';
        name.value = row.name;
        name.setAttribute('aria-label', `Name of breakpoint ${index + 1}`);
        name.addEventListener('change', () => {
          rows[index] = { name: name.value, minWidth: row.minWidth };
          applyRows();
        });
        const width = doc.createElement('input');
        width.type = 'number';
        width.min = '0';
        width.value = String(row.minWidth);
        width.setAttribute('aria-label', `Min width of breakpoint ${index + 1}`);
        width.addEventListener('change', () => {
          rows[index] = { name: row.name, minWidth: Number(width.value) };
          applyRows();
        });
        const tr = doc.createElement('tr');
        const first = doc.createElement('td');
        const second = doc.createElement('td');
        first.append(name);
        second.append(width);
        tr.append(first, second);
        tbody.append(tr);
      });
    };
    buildRows();

    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Breakpoints');
    const head = doc.createElement('thead');
    head.innerHTML = '<tr><th scope="col">Name</th><th scope="col">Min width (px)</th></tr>';
    table.append(head, tbody);

    target.append(
      badge,
      table,
      message,
      action(doc, 'Reset to defaults', () => {
        rows = DEFAULT_BREAKPOINTS.map((b) => ({ name: b.name, minWidth: b.minWidth }));
        buildRows();
        applyRows();
      }),
      box,
      log.element,
    );
  },
} satisfies Example;