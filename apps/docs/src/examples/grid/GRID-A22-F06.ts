import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f06.js';
import code from './_element/a22-f06.ts?raw';

export default {
  featureId: 'GRID-A22-F06',
  title: 'Keyboard-accessible menus',
  description:
    'Grid menus follow the ARIA menu pattern: arrows, Home, End, typeahead, Escape and Tab.',
  expectedBehavior:
    'Shift+F10 on a cell or header opens its menu. Arrows move and skip the separator, letters jump to the matching item, and with loop off the arrows stop at the ends.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'menuOptions',
      description: 'typeahead and loop.',
    },
    {
      kind: 'Event',
      name: 'war-menu-focus',
      description: 'The item that received focus.',
    },
    {
      kind: 'Type',
      name: 'PopupMenuItem',
      description: 'separator, disabled, checked, shortcut and items.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
