import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F15',
  title: 'Show what undo changed',
  description:
    'history.revealOnUndo opens the category of the property, scrolls to it and marks it; focusOnUndo moves focus to the row or its editor. A row hidden by the search stays hidden and is only announced.',
  expectedBehavior:
    'Change the far property, collapse Advanced and press Undo: the category opens, the row is scrolled into view and marked.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'reveal',
      label: 'history.revealOnUndo',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'focus',
      label: 'history.focusOnUndo',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'row', label: 'row' },
        { value: 'editor', label: 'editor' },
      ],
    },
    {
      name: 'duration',
      label: 'history.highlightDuration',
      type: 'select',
      default: '1500',
      options: [
        { value: '500', label: '500' },
        { value: '1500', label: '1500' },
        { value: '4000', label: '4000' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.history = { revealOnUndo: true, focusOnUndo: 'editor', highlightDuration: 1500 };",
  ),
  async render(target, values) {
    const names = Array.from({ length: 30 }, (_, i) => `field${i + 1}`);
    const grid = await renderPropertyGrid(target, {
      history: {
        revealOnUndo: Boolean(values['reveal']),
        focusOnUndo: values['focus'] as 'none' | 'row' | 'editor',
        highlightDuration: Number(values['duration']),
      },
      descriptors: {
        ...Object.fromEntries(names.map((name) => [name, {}])),
        far: { category: 'Advanced' },
      },
      value: {
        ...Object.fromEntries(names.map((name) => [name, 0])),
        far: 1,
      },
    });
    grid.style.maxBlockSize = '20rem';
    grid.style.overflow = 'auto';
    addButton(target, 'Change far and collapse', async () => {
      await grid.setValue('far', 2, { record: true });
      await grid.collapseCategory('Advanced');
    });
    addButton(target, 'Undo', () => grid.undo());
  },
};

export default example;
