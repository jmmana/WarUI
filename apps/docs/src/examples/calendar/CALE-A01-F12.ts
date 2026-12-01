import type { Example } from '../../lib/examples.js';
import { WarCalendarStickyHeader } from '@warlockcode/warui';
import { action, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendarStickyHeader } from '@warlockcode/warui';

// body: the element with overflow:auto; header: a descendant of body
const sticky = new WarCalendarStickyHeader(body, header, {
  stickyHeader: true,
  stickyHeaderShadow: true,
});
sticky.setOptions({ stickyHeaderShadow: false });
sticky.destroy();`;

const ROW = 40;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COLUMNS = '3.5rem repeat(7, minmax(4rem, 1fr))';

export default {
  featureId: 'CALE-A01-F12',
  title: 'Sticky header inside body scroll',
  description:
    'Keep the day-of-week headers pinned at the top of the body while the 24-hour grid scrolls.',
  expectedBehavior:
    'While scrolling the 400px body, the day header row stays pinned at the top, with an optional shadow that appears only after scrolling. With the option off, the header scrolls away with the content.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'stickyHeader',
      description:
        'Pins the header to the top of the body scroller (position: sticky; top: 0). Header and rows share one scroll container, so column widths stay aligned with classic or overlay scrollbars and horizontal scrolling moves both together. The header keeps its columnheader roles; the body gets scroll-padding-top equal to the header height so a focused cell is never hidden under it. An all-day row placed inside the header element is part of the sticky section.',
      type: 'boolean (default true)',
    },
    {
      kind: 'Option',
      name: 'stickyHeaderShadow',
      description:
        'Adds the war-calendar__sticky-header--shadow class and a box-shadow only while body.scrollTop is greater than 0.',
      type: 'boolean (default false)',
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
    const body = doc.createElement('div');
    body.style.cssText =
      'block-size:400px;overflow:auto;border:1px solid currentColor';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Week view');
    grid.style.minInlineSize = '36rem';

    const header = doc.createElement('div');
    header.setAttribute('role', 'row');
    header.style.cssText = `display:grid;grid-template-columns:${COLUMNS}`;
    for (const label of ['Time', ...DAYS]) {
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'columnheader');
      cell.style.cssText = 'padding:0.5rem;border-block-end:1px solid currentColor';
      cell.textContent = label;
      header.append(cell);
    }
    grid.append(header);

    for (let hour = 0; hour < 24; hour += 1) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.cssText = `display:grid;grid-template-columns:${COLUMNS};block-size:${ROW}px`;
      const time = doc.createElement('div');
      time.setAttribute('role', 'rowheader');
      time.style.padding = '0 0.5rem';
      time.textContent = `${String(hour).padStart(2, '0')}:00`;
      row.append(time);
      for (const day of DAYS) {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', `${day} ${String(hour).padStart(2, '0')}:00`);
        cell.style.borderBlockEnd = '1px solid rgb(128 128 128 / 0.4)';
        row.append(cell);
      }
      grid.append(row);
    }
    body.append(grid);

    const sticky = new WarCalendarStickyHeader(body, header, {
      stickyHeader: true,
      stickyHeaderShadow: true,
    });

    target.append(
      toggle(doc, 'stickyHeader', true, (checked) =>
        sticky.setOptions({ stickyHeader: checked }),
      ),
      toggle(doc, 'stickyHeaderShadow', true, (checked) =>
        sticky.setOptions({ stickyHeaderShadow: checked }),
      ),
      action(doc, 'Scroll to 18:00', () => {
        body.scrollTop = 18 * ROW;
      }),
      body,
    );

    body.scrollTop = 8 * ROW;
    globalThis.requestAnimationFrame?.(() => {
      body.scrollTop = 8 * ROW;
      sticky.update();
    });
  },
} satisfies Example;