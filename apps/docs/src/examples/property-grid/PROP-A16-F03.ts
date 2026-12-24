import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F03',
  title: 'Undo and redo from code and from the toolbar',
  description:
    'undo() and redo() say whether they did something; canUndo and canRedo are properties. history.showToolbar draws the two buttons without the rest of the toolbar.',
  expectedBehavior:
    'The Undo and Redo buttons above the grid start disabled and follow the steps, as the built-in buttons do.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'bar',
      label: 'history.showToolbar',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.history = { showToolbar: true };\ngrid.addEventListener('war-history-change', ({ detail }) => {\n  undoButton.disabled = !detail.canUndo;\n  redoButton.disabled = !detail.canRedo;\n});",
  ),
  async render(target, values) {
    const bar = target.ownerDocument.createElement('div');
    target.append(bar);
    const host = target.ownerDocument.createElement('div');
    target.append(host);
    const grid = await renderPropertyGrid(
      host,
      {
        history: { showToolbar: Boolean(values['bar']) },
        value: { text: 'Ok', width: 120 },
      },
      {
        'war-history-change': () => {
          buttons[0]!.disabled = !grid.canUndo;
          buttons[1]!.disabled = !grid.canRedo;
        },
      },
    );
    addButton(bar, 'Undo', () => grid.undo());
    addButton(bar, 'Redo', () => grid.redo());
    const buttons = [...bar.querySelectorAll('button')];
    for (const button of buttons) button.disabled = true;
    addButton(target, 'Set width to 200', () =>
      grid.setValue('width', 200, { record: true }),
    );
    addButton(target, 'Set text to Go', () =>
      grid.setValue('text', 'Go', { record: true }),
    );
  },
};

export default example;
