import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F18',
  title: 'Undo and validation',
  description:
    'A refused edit makes no step. Undo and redo write the recorded value even when a rule between two fields now fails, and the message shows at once.',
  expectedBehavior:
    'Set min to 8, then to 2, lower max to 5 and press Undo: min is 8 again and marked as above max. Max is out of the history here.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'rule', label: 'min < max', type: 'checkbox', default: true },
    {
      name: 'revalidate',
      label: 'history.revalidateOnUndo',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.history = { revalidateOnUndo: true };\ngrid.addEventListener('war-validation-change', ({ detail }) => console.log(detail));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        history: { revalidateOnUndo: Boolean(values['revalidate']) },
        descriptors: {
          min: {
            validate: (min, object) =>
              !values['rule'] || Number(min) < (object as { max: number }).max
                ? undefined
                : 'Min must be below max',
          },
          max: { historyIgnore: true },
          email: {
            validate: (v) => (String(v).includes('@') ? undefined : 'Needs @'),
          },
        },
        value: { min: 1, max: 10, email: 'a@example.com' },
      },
      {
        'war-validation-change': (event) => {
          const { key, valid } = (
            event as CustomEvent<{ key: string; valid: boolean }>
          ).detail;
          show(`${key}: ${valid ? 'valid' : 'invalid'}`);
        },
      },
    );
    addButton(target, 'Min 8', () => grid.setValue('min', 8, { record: true }));
    addButton(target, 'Min 2', () => grid.setValue('min', 2, { record: true }));
    addButton(target, 'Lower max to 5', () =>
      grid.setValue('max', 5, { record: true }),
    );
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'Checks');
  },
};

export default example;
