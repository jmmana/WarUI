import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const shipped = (object: object) =>
  (object as { status: string }).status === 'shipped';

const example: Example = {
  featureId: 'PROP-A02-F10',
  title: 'Read-only and conditional editing',
  description:
    'readOnly locks for good, readOnlyWhen follows the object and the grid-wide readOnly locks everything.',
  expectedBehavior:
    'Choosing shipped locks Discount and shows a lock with the reason. Locked rows can still be focused and copied with Ctrl+C.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'all', label: 'Grid read-only', type: 'checkbox', default: false },
    { name: 'reason', label: 'Show reason', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.descriptors = {\n  id: { readOnly: true },\n  discount: {\n    readOnlyWhen: (order) => order.status === 'shipped',\n    readOnlyReason: 'A shipped order cannot change its discount',\n  },\n};",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      descriptors: {
        id: { readOnly: true },
        status: { options: ['open', 'shipped'] },
        discount: {
          readOnlyWhen: shipped,
          ...(values['reason'] && {
            readOnlyReason: 'A shipped order cannot change its discount',
          }),
        },
      },
      readOnly: Boolean(values['all']),
      value: { id: 'ord-7', status: 'open', discount: 10 },
    });
  },
};

export default example;
