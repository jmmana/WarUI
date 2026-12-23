import type { ChangeRecord } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F21',
  title: 'Several objects at once',
  description:
    'targets edits several objects: differing values show as mixed and one commit writes them all.',
  expectedBehavior:
    'Editing opacity writes to every target and sends one event with one record per target.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'multiMode',
      type: 'select',
      default: 'intersection',
      options: [
        { value: 'intersection', label: 'intersection' },
        { value: 'union', label: 'union' },
      ],
    },
    {
      name: 'count',
      label: 'Selected targets',
      type: 'number',
      default: 3,
      min: 1,
      max: 3,
    },
  ],
  sources: propertyGridSources(
    "grid.targets = [circle, square, star];\ngrid.multiMode = 'intersection';",
  ),
  async render(target, values) {
    let show = (_: string) => {};
    const shapes = [
      { fill: '#336699', opacity: 1, visible: true, radius: 4 },
      { fill: '#336699', opacity: 0.5, visible: false, side: 8 },
      { fill: '#993366', opacity: 0.8, visible: true },
    ];
    const grid = await renderPropertyGrid(target, {
      targets: shapes.slice(0, Number(values['count'])),
      multiMode: values['mode'] as 'intersection' | 'union',
      // Reading `#336699` as a colour is asked for.
      inferenceRules: { semanticStrings: true },
    });
    grid.addEventListener('war-value-change', (event) => {
      const { records } = (event as CustomEvent<{ records: ChangeRecord[] }>)
        .detail;
      show(
        records
          .map(
            (r) =>
              `target ${r.target}: ${r.path.join('.')} ${String(r.prev)} to ${String(r.next)}`,
          )
          .join('\n'),
      );
    });
    show = addPanel(target, 'Records of the last event');
  },
};

export default example;
