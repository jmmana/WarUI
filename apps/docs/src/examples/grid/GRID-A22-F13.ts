import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f13.js';
import code from './_element/a22-f13.ts?raw';

export default {
  featureId: 'GRID-A22-F13',
  title: 'Sidebar tool panel host',
  description:
    'A collapsible, resizable sidebar holds tool panels behind a tab strip.',
  expectedBehavior:
    'A tab opens its panel and closes it again. The edge resizes the panel between its limits, also with the arrow keys. The grid takes the remaining width.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sideBar',
      description:
        'position, panels, defaultPanel, width, minWidth, maxWidth, resizable and hiddenByDefault.',
    },
    {
      kind: 'Method',
      name: 'openToolPanel',
      description: 'Opens a panel and moves focus into it.',
    },
    {
      kind: 'Method',
      name: 'closeToolPanel',
      description: 'Closes the open panel.',
    },
    {
      kind: 'Method',
      name: 'getOpenedToolPanel',
      description: 'The id of the open panel, or null.',
    },
    {
      kind: 'Event',
      name: 'war-tool-panel-change',
      description: 'A panel opened or closed.',
    },
    {
      kind: 'Event',
      name: 'war-tool-panel-resize',
      description: 'The new width.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
