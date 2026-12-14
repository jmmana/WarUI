import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F07',
  'Tree-shakeable modular subpath exports',
  'The package exposes per-component subpath modules and a side-effects list, so only the used menu is bundled.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      log(
        'import "@warlockcode/warui/components/context-menu/war-context-menu" registers only this menu (and its dropdown and popover base)',
      );
      button('count registered war-* tags', () =>
        log(
          `${[...document.querySelectorAll('*')].filter((n) => n.localName.startsWith('war-')).length} war-* elements on this page`,
        ),
      );
      void menu;
    },
    code: 'import \'@warlockcode/warui/components/context-menu/war-context-menu\';\\n// package.json: "sideEffects": ["./dist/components/**/war-*.js"]',
  },
);
