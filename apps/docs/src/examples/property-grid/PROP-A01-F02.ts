import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F02',
  title: 'Property discovery rules',
  description:
    'discovery says which keys become rows: inherited, non enumerable, symbol and filtered ones, and their order.',
  expectedBehavior:
    'Each option adds or removes rows at once, the number of rows is announced, and order sorts them.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'inherited',
      label: 'includeInherited',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'hidden',
      label: 'includeNonEnumerable',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'symbols',
      label: 'includeSymbols',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'order',
      label: 'order',
      type: 'select',
      default: 'insertion',
      options: [
        { value: 'insertion', label: 'insertion' },
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'custom', label: 'custom' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.value = bound;\ngrid.discovery = { includeSymbols: true, includeInherited: true, order: 'alphabetical' };",
  ),
  async render(target, values) {
    const bound = Object.create({ inherited: 'from the prototype' }) as Record<
      PropertyKey,
      unknown
    >;
    Object.assign(bound, {
      name: 'Node',
      size: 12,
      active: true,
      [Symbol('internal')]: 'secret',
    });
    Object.defineProperty(bound, 'cache', {
      value: 42,
      enumerable: false,
      writable: true,
    });
    await renderPropertyGrid(target, {
      value: bound,
      discovery: {
        includeInherited: Boolean(values['inherited']),
        includeNonEnumerable: Boolean(values['hidden']),
        includeSymbols: Boolean(values['symbols']),
        order:
          values['order'] === 'custom'
            ? ['size', 'name']
            : (values['order'] as 'insertion' | 'alphabetical'),
      },
    });
  },
};

export default example;
