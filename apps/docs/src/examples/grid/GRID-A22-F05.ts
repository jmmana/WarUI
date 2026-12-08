import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f05.js';
import code from './_element/a22-f05.ts?raw';

export default {
  featureId: 'GRID-A22-F05',
  title: 'Submenus and checkable items',
  description: 'Menu items can hold submenus and checked state.',
  expectedBehavior: 'The cell menu has a Mark submenu with checkable entries.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'PopupMenuItem',
      description: 'id, label, run, disabled, checked and items.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
