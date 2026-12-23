import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F09',
  title: 'Frozen state',
  description:
    'A frozen object is never written: the grid copies it, and emitMode updater sends (previous) => next.',
  expectedBehavior:
    'Edits work. Forcing mutate logs one warning in development and copies all the same.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'emit',
      label: 'emit',
      type: 'select',
      default: 'value',
      options: [
        { value: 'value', label: 'value' },
        { value: 'updater', label: 'updater' },
      ],
    },
    {
      name: 'mutate',
      label: 'Force mutate strategy',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.value = Object.freeze(state);\ngrid.controlled = true;\ngrid.emitMode = 'updater';\ngrid.onValueChange = (update) => {\n  state = update(state);\n  grid.value = Object.freeze(state);\n};",
  ),
  async render(target, values) {
    type Bound = { name: string; size: number };
    let state: Bound = Object.freeze({ name: 'Frozen', size: 3 });
    let show = (_: string) => {};
    const grid = await renderPropertyGrid(target, {
      value: state,
      emitMode: values['emit'] as 'value' | 'updater',
      updateStrategy: values['mutate'] ? 'mutate' : 'copyOnWrite',
      onValueChange: (next: Bound | ((previous: Bound) => Bound)) => {
        state = Object.freeze(typeof next === 'function' ? next(state) : next);
        grid.value = state;
        show(
          `received a ${typeof next === 'function' ? 'function' : 'value'}: ${JSON.stringify(state)}`,
        );
      },
    });
    show = addPanel(target, 'Result');
  },
};

export default example;
