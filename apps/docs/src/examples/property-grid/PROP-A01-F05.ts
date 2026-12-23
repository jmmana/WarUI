import type { ChangeRecord } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F05',
  title: 'Change event payload',
  description:
    'Every commit sends a record: path as a list of keys, previous and next value, source and the next root.',
  expectedBehavior:
    'Each edit adds a line to the log; onPropertyChange is logged before onValueChange. The button writes with source api.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'property',
      label: 'Log onPropertyChange',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'value',
      label: 'Log onValueChange',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.value = { name: 'Ada', tags: ['admin'] };\ngrid.onPropertyChange = ({ path, prev, next, source }) => patch(path, next);",
  ),
  async render(target, values) {
    let log = (_: string) => {};
    const describe = (record: ChangeRecord) =>
      `path ${JSON.stringify(record.path)} prev ${JSON.stringify(record.prev)} next ${JSON.stringify(record.next)} source ${record.source}`;
    const grid = await renderPropertyGrid(target, {
      value: { name: 'Ada', age: 36, tags: ['admin'] },
      onPropertyChange: (record) => {
        if (values['property']) log(`onPropertyChange ${describe(record)}`);
      },
      onValueChange: (_: unknown, record: ChangeRecord) => {
        if (values['value']) log(`onValueChange ${describe(record)}`);
      },
    });
    addButton(target, 'Add a year with setProperty', () =>
      grid.setProperty('age', Number(grid.getProperty('age')) + 1),
    );
    let clear = () => {};
    addButton(target, 'Clear log', () => clear());
    log = addPanel(target, 'Event log', true);
    const panel = target.lastElementChild!;
    clear = () => (panel.textContent = '');
  },
};

export default example;
