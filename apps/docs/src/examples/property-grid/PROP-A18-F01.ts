import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const descriptors = {
  width: { category: 'Stroke', description: 'How wide the stroke is.' },
  dash: { category: 'Stroke', description: 'The length of each dash.' },
  join: { category: 'Stroke', description: 'How two lines meet.' },
  cap: { category: 'Stroke', description: 'How a line ends.' },
  fill: { category: 'Fill', description: 'The colour inside the shape.' },
  alpha: { category: 'Fill', description: '1 is solid, 0 is invisible.' },
  rule: { category: 'Fill', description: 'What counts as inside.' },
  pattern: { category: 'Fill', description: 'A repeated picture.' },
  font: { category: 'Text', description: 'The family of the labels.' },
  size: { category: 'Text', description: 'The height of the letters.' },
  weight: { category: 'Text', description: 'How heavy the letters are.' },
  align: { category: 'Text', description: 'Where a short line sits.' },
};

const example: Example = {
  featureId: 'PROP-A18-F01',
  title: 'Docked description panel',
  description:
    'The panel under the grid names the focused property and explains it.',
  expectedBehavior:
    'Moving the focus with the mouse or the keyboard changes the heading and the text at once.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'visible', label: 'show the panel', type: 'checkbox', default: true },
    {
      name: 'property',
      label: 'focused property',
      type: 'select',
      default: 'width',
      options: Object.keys(descriptors).map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'text',
      label: 'its description',
      type: 'text',
      default: 'How wide the stroke is.',
    },
  ],
  sources: propertyGridSources(
    "grid.descriptionPanel = { visible: true, headingLevel: 3 };\nawait grid.focusProperty('width');\ngrid.getFocusedProperty();\ngrid.addEventListener('war-selection-change', (event) => {});",
  ),
  async render(target, values) {
    const key = String(values['property'] ?? 'width');
    const own = descriptors[key as keyof typeof descriptors];
    const text = values['text'] ? String(values['text']) : own.description;
    const grid = await renderPropertyGrid(target, {
      descriptionPanel: { visible: values['visible'] !== false },
      descriptors: { ...descriptors, [key]: { ...own, description: text } },
      value: Object.fromEntries(Object.keys(descriptors).map((n) => [n, 1])),
    });
    await grid.focusProperty(key);
    addButton(target, 'Focus the fill', () => grid.focusProperty('fill'));
  },
};

export default example;
