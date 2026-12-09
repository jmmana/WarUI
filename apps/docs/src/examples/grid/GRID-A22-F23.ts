import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f23.js';
import code from './_element/a22-f23.ts?raw';

export default {
  featureId: 'GRID-A22-F23',
  title: 'Touch and long-press menus',
  description:
    'A long press opens the menu of a cell or header; narrow screens get a bottom sheet.',
  expectedBehavior:
    'Holding a finger still for half a second opens the menu as a sheet with large items; a submenu opens as its own view with a way back. Moving the finger or scrolling cancels the press.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'menuOptions.touch',
      description:
        'longPressMs, presentation (popover, sheet or auto) and sheetBreakpoint.',
    },
    {
      kind: 'Event',
      name: 'war-menu-open',
      description:
        'source (mouse, keyboard or touch), kind, columnId and rowId.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
