import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f17.js';
import code from './_element/a23-f17.ts?raw';

export default {
  featureId: 'GRID-A23-F17',
  title: 'Forced-colors support',
  description:
    'Under Windows High Contrast the grid maps states to system colors; this demo emulates the mode.',
  expectedBehavior:
    'Focus and selection are outlined with Highlight, borders use CanvasText and invalid cells keep a dashed border, without relying on color alone.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.forcedColors',
      description:
        'auto follows the browser; emulate applies the rules without the media query.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
