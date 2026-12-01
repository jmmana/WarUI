import {
  autoPlace,
  panelPlacementStrategies,
  placementAnnouncement,
  type PlacementPanel,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { demoColumns, miniMap } from '../../lib/layout-demo.js';

const source = `const placed = autoPlace(
  [
    { id: 'P1', x: 0, y: 0, w: 4, h: 2 },
    { id: 'P2', x: 8, y: 1, w: 4, h: 2 },
    { id: 'U1', w: 3, h: 1 }, // no x or y: placed automatically
  ],
  { columns: 12, placementStrategy: 'row-first' },
);
placementAnnouncement('U1', placed[2]); // "Panel U1 added at row 1, column 5"`;

export default {
  featureId: 'DASH-A02-F04',
  title: 'Auto-placement when position is omitted',
  description:
    'Two positioned panels and three panels with a size only. Add more unpositioned panels and switch the strategy.',
  expectedBehavior:
    'Unpositioned panels fill gaps according to the selected strategy. Positioned panels never move. Repeated runs with the same input produce the same layout.',
  status: 'experimental',
  controls: [
    {
      name: 'placementStrategy',
      label: 'Placement strategy',
      type: 'select',
      default: 'row-first',
      options: panelPlacementStrategies.map((s) => ({ value: s, label: s })),
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'autoPlace',
      type: '(panels, { columns, placementStrategy?, warn? }) => panels',
      description:
        'Resolves x and y for panels that omit them. Explicit panels are placed first and never displaced by auto-placed ones.',
    },
    {
      kind: 'Option',
      name: 'placementStrategy',
      type: "'row-first' | 'column-first'",
      description: 'Scan order used to find the first free area. Default row-first.',
    },
    { kind: 'Field', name: 'x, y', type: 'number', description: 'Optional position. With only one given, the other is found automatically.' },
    { kind: 'Field', name: 'w, h', type: 'number', description: 'Size in grid units. w is clamped to the column count.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const strategy =
      panelPlacementStrategies.find((s) => s === values.placementStrategy) ??
      'row-first';
    const panels: PlacementPanel[] = [
      { id: 'P1', x: 0, y: 0, w: 4, h: 2 },
      { id: 'P2', x: 8, y: 1, w: 4, h: 2 },
      { id: 'U1', w: 3, h: 1 },
      { id: 'U2', w: 6, h: 2 },
      { id: 'U3', w: 2, h: 2 },
    ];
    let added = 0;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const output = doc.createElement('div');

    const draw = () => {
      const items = autoPlace(panels, {
        columns: demoColumns,
        placementStrategy: strategy,
      });
      output.replaceChildren(
        miniMap(doc, items, demoColumns, `Layout (${strategy})`),
      );
      return items;
    };
    const add = (w: number, h: number) => {
      added += 1;
      const id = `N${added}`;
      panels.push({ id, w, h });
      const placed = draw().find((i) => i.id === id);
      if (placed) status.textContent = placementAnnouncement(id, placed);
    };

    target.append(
      action(doc, 'Add 2x2 unpositioned panel', () => add(2, 2)),
      action(doc, 'Add 6x1 unpositioned panel', () => add(6, 1)),
      status,
      output,
    );
    draw();
  },
} satisfies Example;