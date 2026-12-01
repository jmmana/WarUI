import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action } from '../../lib/calendar-demo.js';
import {
  findDuplicateIds,
  findUnresolvedReferences,
  scopeCalendarIds,
  type InstanceScope,
} from '../../../../../packages/components/src/calendar/war-calendar-instances.js';

const source = `import { WarCalendar } from '@warlockcode/warui';
import { scopeCalendarIds, findDuplicateIds } from '@warlockcode/warui';

const calendar = new WarCalendar(document.querySelector('#host'));
calendar.mount();
const scope = scopeCalendarIds(calendar, { idPrefix: 'team' });
console.log(scope.instanceId); // e.g. "team-1"
console.log(findDuplicateIds(document)); // []
scope.dispose();`;

const sizing = [
  { name: 'fixed height', cell: '', host: 'block-size:180px;overflow:auto' },
  { name: 'auto height', cell: '', host: '' },
  { name: 'fill parent', cell: 'block-size:200px', host: 'block-size:100%;overflow:auto' },
  { name: 'aspect ratio', cell: '', host: 'aspect-ratio:4 / 3;overflow:auto' },
] as const;

export default {
  featureId: 'CALE-A01-F25',
  title: 'Multiple instance isolation',
  description:
    'Several calendars on one page get unique ids and keep their own events, styles and scroll state.',
  expectedBehavior:
    'Actions on one instance never affect the others. The duplicate id checker always reports 0 duplicates. Removing an instance leaves the others fully functional.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'scopeCalendarIds',
      description:
        'Gives a mounted calendar the id <idPrefix>-<n> (n from a global counter) on its root and <id>-<region> on each region, and points the toolbar aria-controls at the body. Ids are re-applied when regions are shown again.',
      type: '(calendar, options?: { idPrefix?: string }) => InstanceScope',
    },
    {
      kind: 'Property',
      name: 'instanceId',
      description: 'The page-unique id of an InstanceScope.',
      type: 'string',
    },
    {
      kind: 'Function',
      name: 'listCalendarInstances',
      description: 'Lists the ids of the currently registered scopes (diagnostics).',
      type: '() => readonly string[]',
    },
    {
      kind: 'Function',
      name: 'findDuplicateIds',
      description: 'Returns every id used more than once below a root.',
      type: '(root?: ParentNode) => string[]',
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
    const grid = doc.createElement('div');
    grid.style.cssText =
      'display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-block:0.5rem';
    const readout = doc.createElement('output');
    readout.setAttribute('aria-label', 'Duplicate id checker');
    const instances: { calendar: WarCalendar; scope: InstanceScope; cell: HTMLElement; host: HTMLElement }[] = [];
    let created = 0;

    const update = () => {
      const unresolved = instances.reduce(
        (total, { host }) =>
          total + findUnresolvedReferences(host).length,
        0,
      );
      readout.textContent =
        `Duplicate ids: ${findDuplicateIds(grid).length} · ` +
        `Unresolved references: ${unresolved} · Instances: ${instances.length} · ` +
        `Scroll offsets: ${instances.map(({ host }) => Math.round(host.scrollTop)).join(', ')}`;
    };

    const add = () => {
      const spec = sizing[created % sizing.length] ?? sizing[0];
      created += 1;
      const cell = doc.createElement('div');
      cell.style.cssText = spec.cell;
      const caption = doc.createElement('p');
      caption.style.margin = '0';
      caption.textContent = `Instance ${created}: ${spec.name}`;
      const host = doc.createElement('div');
      host.style.cssText = spec.host;
      cell.append(caption, host);
      grid.append(cell);
      const tall = doc.createElement('div');
      tall.style.blockSize = '300px';
      tall.textContent = 'Schedule rows';
      const calendar = new WarCalendar(host, {
        label: `Calendar ${created}`,
        toolbarContent: `Team member ${created}`,
        footerContent: tall,
      });
      calendar.mount();
      const scope = scopeCalendarIds(calendar, { idPrefix: 'team' });
      instances.push({ calendar, scope, cell, host });
      update();
    };

    const pick = () => instances[Math.floor(Math.random() * instances.length)];

    for (let i = 0; i < 4; i += 1) add();
    target.append(
      action(doc, 'Add instance', add),
      action(doc, 'Remove random instance', () => {
        const chosen = pick();
        if (!chosen) return;
        instances.splice(instances.indexOf(chosen), 1);
        chosen.scope.dispose();
        chosen.calendar.unmount();
        chosen.cell.remove();
        update();
      }),
      action(doc, 'Scroll one instance', () => {
        const chosen = pick();
        if (chosen) chosen.host.scrollTop += 40;
        update();
      }),
      grid,
      readout,
    );
  },
} satisfies Example;