import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F12',
  'Lists as navigation and menus',
  'The same component works as a selection list, navigation or menu.',
  {
    attributes: [
      ['label', 'Mode'],
      ['value', 'docs'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'docs', text: 'Docs', href: '#docs' },
        { value: 'api', text: 'API', href: '#api' },
      ];
      for (const mode of ['select', 'navigate', 'menu'] as const)
        button(mode, () => {
          s.mode = mode;
        });
    },
    code: "s.items = [{ value: 'docs', text: 'Docs', href: '#docs' }, { value: 'api', text: 'API', href: '#api' }];\nfor (const mode of ['select', 'navigate', 'menu'] as const) button(mode, () => { s.mode = mode; });",
  },
);
