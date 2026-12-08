import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F03',
  'Split button',
  'The main button runs the last choice and the arrow picks another.',
  {
    attributes: [
      ['label', 'Report'],
      ['split-button', true],
      ['remember-last', true],
    ],
    setup: ({ g }) => {
      g.menuItems = [
        { id: 'save', label: 'Save' },
        { id: 'send', label: 'Send' },
      ];
    },
    code: "g.menuItems = [{ id: 'save', label: 'Save' }, { id: 'send', label: 'Send' }];",
  },
);
