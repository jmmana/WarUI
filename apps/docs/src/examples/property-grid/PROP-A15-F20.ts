import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const SHAPES = [
  { opacity: 1, stroke: 'black' },
  { opacity: 0.5, stroke: 'black' },
  { opacity: 0.8, stroke: 'none' },
  { opacity: 1, stroke: 'black' },
  { opacity: 1, stroke: 'none' },
];

const example: Example = {
  featureId: 'PROP-A15-F20',
  title: 'Several objects',
  description:
    'A row says on how many of the selected objects a property is modified.',
  expectedBehavior:
    'A partial marker shows when only some differ. A reset applies to every selected shape.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    ...SHAPES.map((_, i) => ({
      name: `shape${i}`,
      label: `shape ${i + 1} selected`,
      type: 'checkbox' as const,
      default: true,
    })),
    {
      name: 'mode',
      label: 'isNonDefault mode',
      type: 'select',
      default: 'any',
      options: [
        { value: 'any', label: 'any' },
        { value: 'all', label: 'all' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.objects = selectedShapes;\ngrid.isNonDefault('opacity', { mode: 'all' });",
  ),
  async render(target, values) {
    const objects = SHAPES.filter((_, i) => values[`shape${i}`]).map(
      (shape) => ({ ...shape }),
    );
    const grid = await renderPropertyGrid(target, {
      objects,
      showResetButton: 'always',
      descriptors: {
        opacity: { defaultValue: 1 },
        stroke: { defaultValue: 'black' },
      },
    });
    const mode = values['mode'] === 'all' ? 'all' : 'any';
    let show: (text: string) => void = () => {};
    const tell = () =>
      show(
        `opacity non-default (${mode}): ${grid.isNonDefault('opacity', { mode })}`,
      );
    addButton(target, 'Reset opacity', () => {
      void grid.resetToDefault('opacity').then(tell);
    });
    show = addPanel(target, 'State', true);
    await grid.updateComplete;
    tell();
  },
};

export default example;
