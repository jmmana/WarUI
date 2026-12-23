import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F23',
  title: 'Undo and redo',
  description:
    'The grid keeps a history: Ctrl or Cmd with Z and Y, undo(), redo(), canUndo, canRedo and onHistoryChange.',
  expectedBehavior:
    'Each commit adds a step; a new edit after undo clears what could be redone.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'history.enabled',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'limit',
      label: 'history.limit',
      type: 'number',
      default: 50,
      min: 1,
      max: 100,
    },
  ],
  sources: propertyGridSources(
    'grid.history = { enabled: true, limit: 50 };\ngrid.onHistoryChange = ({ canUndo, past }) => console.log(canUndo, past);\nawait grid.undo();',
  ),
  async render(target, values) {
    let show = (_: string) => {};
    const grid = await renderPropertyGrid(target, {
      value: { title: 'Draft', size: 12 },
      history: {
        enabled: Boolean(values['enabled']),
        limit: Number(values['limit']),
      },
      onHistoryChange: ({ past, future }) =>
        show(`undo: ${past}, redo: ${future}`),
    });
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Redo', () => grid.redo());
    show = addPanel(target, 'History');
    show('undo: 0, redo: 0');
  },
};

export default example;
