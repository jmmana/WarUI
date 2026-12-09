import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f12.js';
import code from './_element/a15-f12.ts?raw';

export default {
  featureId: 'GRID-A15-F12',
  title: 'DataAnnotations metadata import',
  description: 'Enforce the rules of a .NET model from its metadata JSON.',
  expectedBehavior:
    'Required, Range, StringLength and EmailAddress apply with the server messages; CreditCard is listed as unsupported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validationFromAnnotations',
      description: 'Maps the versioned metadata contract to rules.',
    },
    {
      kind: 'Property',
      name: 'annotationMap',
      description: 'Maps custom attributes.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
