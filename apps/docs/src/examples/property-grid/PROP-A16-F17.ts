import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F17',
  title: 'Keep properties out of the history',
  description:
    'historyIgnore on a property, history.ignoreCategories for whole categories and history.filter for single steps. The change is written and reported, but makes no step.',
  expectedBehavior:
    'Zoom in: no step. Widen by 1 with the filter on: no step. Widen by 10: one step, and Undo leaves the zoom as it is.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'ignore',
      label: 'zoom.historyIgnore',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'filter',
      label: 'history.filter (under 5)',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = { zoom: { historyIgnore: true } };\ngrid.history = {\n  ignoreCategories: ['View'],\n  filter: ({ changes: [c] }) => Math.abs(c.newValue - c.oldValue) >= 5,\n};",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        history: {
          ...(values['filter'] && {
            filter: ({ changes: [change] }) =>
              Math.abs(Number(change!.newValue) - Number(change!.oldValue)) >=
              5,
          }),
        },
        descriptors: {
          zoom: { historyIgnore: Boolean(values['ignore']) },
          width: {},
        },
        value: { zoom: 1, width: 100 },
      },
      {
        'war-value-change': () =>
          queueMicrotask(() => show(`steps: ${grid.getHistoryLength()}`)),
      },
    );
    const add = (key: 'zoom' | 'width', by: number) => () =>
      grid.setValue(key, (grid.value as Record<string, number>)[key]! + by, {
        record: true,
      });
    addButton(target, 'Zoom in', add('zoom', 1));
    addButton(target, 'Widen by 1', add('width', 1));
    addButton(target, 'Widen by 10', add('width', 10));
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'History');
  },
};

export default example;
