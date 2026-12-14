import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f31.js';
import code from './_element/a23-f31.ts?raw';

export default {
  featureId: 'GRID-A23-F31',
  title: 'Column-based ARIA row headers',
  description:
    'The cells of one column become row headers, so a screen reader announces them with the other cells of the row.',
  expectedBehavior:
    'The accessibility tree shows role=rowheader on every Name cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.rowHeaderField',
      description: 'Id of the column whose cells get role=rowheader.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
