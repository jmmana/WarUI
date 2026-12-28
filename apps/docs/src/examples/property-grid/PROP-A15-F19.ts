import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F19',
  title: 'Reset as one undo step',
  description:
    'Every reset is one entry of the history; undoable: false leaves none.',
  expectedBehavior:
    'Reset a category, then Undo: all its values come back at once. The list shows the label of each step.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'undoable', label: 'undoable', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.resetCategory('Typography', { undoable: true });\ngrid.undo();",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(target, {
      groupByCategory: true,
      showResetButton: 'always',
      value: { size: 20, weight: 700, gap: 16 },
      descriptors: {
        size: { category: 'Typography', defaultValue: 14 },
        weight: { category: 'Typography', defaultValue: 400 },
        gap: { category: 'Layout', defaultValue: 8 },
      },
    });
    const update = () =>
      show(
        grid
          .getHistory()
          .map((entry) => entry.label)
          .join('\n'),
      );
    grid.addEventListener('war-history-change', update);
    const options = { undoable: Boolean(values['undoable']) };
    addButton(target, 'Reset size', () => {
      void grid.resetToDefault('size', options);
    });
    addButton(target, 'Reset Typography', () => {
      void grid.resetCategory('Typography', options);
    });
    addButton(target, 'Reset all', () => void grid.resetAll(options));
    addButton(target, 'Undo', () => void grid.undo());
    addButton(target, 'Redo', () => void grid.redo());
    show = addPanel(target, 'History');
  },
};

export default example;
