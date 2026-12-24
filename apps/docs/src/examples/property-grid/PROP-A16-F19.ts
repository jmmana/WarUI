import { createManager } from '../../lib/history-manager-example.js';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F19',
  title: 'Use your own undo manager',
  description:
    'history.adapter gives each step to the app as a command with apply and revert. Keys, buttons, undo() and redo() ask the adapter.',
  expectedBehavior:
    'With the adapter on, edits show in the list of the app, and Ctrl+Z in the grid takes the newest one back.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'log', label: 'Log commands', type: 'checkbox', default: true },
    {
      name: 'external',
      label: 'history.adapter',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    'grid.history = {\n  adapter: { record, undo, redo, canUndo, canRedo, subscribe },\n};',
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const manager = createManager((lines) => {
      if (values['log']) show(lines);
    });
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      history: values['external'] ? { adapter: manager.adapter } : true,
      value: { width: 120, title: 'Draft' },
    });
    addButton(target, 'Widen', () =>
      grid.setValue('width', (grid.value as { width: number }).width + 10, {
        record: true,
      }),
    );
    show = addPanel(target, 'Commands of the app');
  },
};

export default example;
