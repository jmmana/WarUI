import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F02',
  title: 'Empty and placeholder panel',
  description:
    'With placeholderText the panel waits for a focused row; a property without a description has its own text.',
  expectedBehavior:
    'The placeholder shows until a row is focused and again after clearFocus(). An empty placeholder leaves the panel blank.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'placeholder',
      label: 'placeholderText',
      type: 'text',
      default: 'Select a property to read about it',
    },
    {
      name: 'empty',
      label: 'emptyDescriptionText',
      type: 'text',
      default: 'No description available',
    },
    {
      name: 'title',
      label: 'showTitleWhenEmpty',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.descriptionPanel = {\n  placeholderText: 'Select a property',\n  emptyDescriptionText: 'No description available',\n};\nawait grid.clearFocus();",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      descriptionPanel: {
        placeholderText: String(values['placeholder'] ?? ''),
        emptyDescriptionText: String(values['empty'] ?? ''),
        showTitleWhenEmpty: values['title'] !== false,
      },
      descriptors: { width: { description: 'How wide the stroke is.' } },
      value: { width: 2, color: 'red' },
    });
    addButton(target, 'Clear the focus', () => grid.clearFocus());
  },
};

export default example;
