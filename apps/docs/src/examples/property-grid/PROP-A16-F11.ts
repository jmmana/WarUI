import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F11',
  title: 'Merge continuous edits',
  description:
    'Edits of one property made within history.mergeWindowMs are one step; historyMerge on a property says otherwise. Letting go of a slider ends its step.',
  expectedBehavior:
    'With a window, press Step up several times: one step. Drag the slider twice: two steps. With 0 every change is a step.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'window',
      label: 'history.mergeWindowMs',
      type: 'select',
      default: '1000',
      options: [
        { value: '0', label: '0' },
        { value: '1000', label: '1000' },
        { value: '2000', label: '2000' },
      ],
    },
    {
      name: 'merge',
      label: 'opacity historyMerge',
      type: 'select',
      default: 'auto',
      options: [
        { value: 'auto', label: 'auto' },
        { value: 'never', label: 'never' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.history = { mergeWindowMs: 1000 };\ngrid.descriptors = { opacity: { editor: 'slider', historyMerge: 'auto' } };",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        history: { mergeWindowMs: Number(values['window']) },
        descriptors: {
          opacity: {
            editor: 'slider',
            min: 0,
            max: 100,
            step: 1,
            historyMerge: values['merge'] as 'auto' | 'never',
          },
          count: {},
        },
        value: { opacity: 0, count: 0 },
      },
      {
        'war-history-change': () => show(`steps: ${grid.getHistoryLength()}`),
      },
    );
    addButton(target, 'Step up', () =>
      grid.setValue('count', (grid.value as { count: number }).count + 1, {
        record: true,
      }),
    );
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'History');
  },
};

export default example;
