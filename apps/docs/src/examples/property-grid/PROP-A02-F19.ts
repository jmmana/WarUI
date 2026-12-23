import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F19',
  title: 'Several sources of descriptors',
  description:
    'Explicit descriptors, decorators, a schema and inference are merged field by field, the first of sourcePrecedence winning. A missing field never hides a lower one; null clears it.',
  expectedBehavior:
    'Changing the precedence changes the labels. With intersect the size takes the strictest range, and the membership chooses the rows.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'first',
      label: 'First in precedence',
      type: 'select',
      default: 'explicit',
      options: ['explicit', 'schema', 'inferred'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'constraints',
      label: 'constraints',
      type: 'select',
      default: 'override',
      options: ['override', 'intersect'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'keys',
      label: 'mergeStrategy',
      type: 'select',
      default: 'union',
      options: ['union', 'explicit', 'intersection'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'schema',
      label: 'Read the schema',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.schema = schema;\ngrid.descriptors = { size: { label: 'My size' } };\ngrid.sourcePrecedence = ['explicit', 'decorators', 'schema', 'inferred'];\ngrid.mergeFieldStrategies = { constraints: 'intersect' };\ngrid.value = model;",
  ),
  async render(target, values) {
    const first = values['first'] as 'explicit' | 'schema' | 'inferred';
    await renderPropertyGrid(target, {
      schema: {
        properties: {
          size: { type: 'integer', title: 'Schema size', maximum: 9 },
          kind: { type: 'string', title: 'Schema kind' },
        },
      },
      descriptors: {
        size: { label: 'My size', constraints: { min: 4, max: 20 } },
        note: { label: 'My note' },
      },
      ...(values['schema']
        ? {}
        : { descriptorSources: ['explicit', 'inferred'] as const }),
      ...(first === 'explicit'
        ? {}
        : { sourcePrecedence: [first, 'explicit'] as const }),
      mergeFieldStrategies: {
        constraints: values['constraints'] as 'override' | 'intersect',
      },
      mergeStrategy: values['keys'] as 'union' | 'explicit' | 'intersection',
      value: { size: 5, kind: 'round', note: 'n' },
    });
  },
};

export default example;
