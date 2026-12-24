import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F06',
  title: 'History change event',
  description:
    'war-history-change is sent once for each change of the steps, with canUndo, canRedo, index, length and the reason: record, undo, redo, clear or evict.',
  expectedBehavior:
    'The status line follows every Edit, Undo, Redo and Clear, and shows why.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.addEventListener('war-history-change', ({ detail }) => {\n  status.textContent = `Undo: ${detail.past} / Redo: ${detail.future} (${detail.reason})`;\n});",
  ),
  async render(target) {
    let show: (text: string) => void = () => {};
    let edits = 0;
    const grid = await renderPropertyGrid(
      target,
      { value: { name: 'Lamp', count: 0 } },
      {
        'war-history-change': (event) => {
          const { past, future, reason } = (
            event as CustomEvent<{
              past: number;
              future: number;
              reason: string;
            }>
          ).detail;
          show(`Undo: ${past} / Redo: ${future} (${reason})`);
        },
      },
    );
    addButton(target, 'Edit', () =>
      grid.setValue('count', ++edits, { record: true }),
    );
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Redo', () => grid.redo());
    addButton(target, 'Clear', () => grid.clearHistory());
    show = addPanel(target, 'Status');
    show('Undo: 0 / Redo: 0');
  },
};

export default example;
