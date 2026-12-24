import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

type Border = { showBorder: boolean };

const example: Example = {
  featureId: 'PROP-A02-F09',
  title: 'Conditional visibility',
  description:
    'visible hides a property for good; visibleWhen reads the object after every change.',
  expectedBehavior:
    'Checking Show border reveals its width and color; unchecking hides them and keeps their values. The debug switch shows hidden rows dimmed.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'hidden',
      label: 'showHiddenProperties',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    'const shown = (object) => object.showBorder;\ngrid.descriptors = {\n  borderWidth: { visibleWhen: shown },\n  internalId: { visible: false },\n};',
  ),
  async render(target, values) {
    const shown = (object: object) => (object as Border).showBorder;
    await renderPropertyGrid(target, {
      descriptors: {
        borderWidth: { visibleWhen: shown },
        borderColor: { visibleWhen: shown },
        internalId: { visible: false },
      },
      showHiddenProperties: Boolean(values['hidden']),
      value: {
        showBorder: false,
        borderWidth: 2,
        borderColor: ['#', '808080'].join(''),
        internalId: 'b-17',
        title: 'Card',
      },
    });
  },
};

export default example;
