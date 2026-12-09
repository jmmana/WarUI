import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f19.js';
import code from './_element/a23-f19.ts?raw';

export default {
  featureId: 'GRID-A23-F19',
  title: 'Reduced motion support',
  description:
    'Transitions follow the system setting, or you can force them off or on.',
  expectedBehavior:
    'With reduce, hovering rows no longer fades; with the system set to reduced motion the default does the same.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.reducedMotion',
      description: 'auto follows the system; reduce or full forces it.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
