import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const sides = () => ({ width: 1, style: 'solid' });

const example: Example = {
  featureId: 'PROP-A15-F14',
  title: 'Modified state of parents',
  description:
    'A parent says how many modified properties it holds, and a deep reset clears them.',
  expectedBehavior:
    'Editing a nested value marks the leaf, and each closed parent above it shows a hollow mark.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'propagate',
      label: 'propagateModifiedState',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.propagateModifiedState = true;\ngrid.resetToDefault('box', { deep: true });",
  ),
  async render(target, values) {
    const side = {
      properties: {
        width: { defaultValue: 1 },
        style: { defaultValue: 'solid' },
      },
    };
    const grid = await renderPropertyGrid(target, {
      highlightNonDefault: true,
      propagateModifiedState: Boolean(values['propagate']),
      value: {
        box: { border: sides(), padding: sides(), shadow: sides() },
        title: 'Card',
      },
      descriptors: {
        box: {
          properties: { border: side, padding: side, shadow: side },
        },
      },
    });
    addButton(target, 'Reset parent', () => {
      const path = grid.selectedProperty ?? 'box';
      void grid.resetToDefault(path, { deep: true });
    });
  },
};

export default example;
