import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F04',
  'Toggle and switch addons',
  'Toggle buttons and switches report their state.',
  {
    attributes: [['label', 'Find']],
    setup: ({ g }) => {
      g.toggles = [
        { id: 'case', label: 'Aa' },
        { id: 'regex', label: '.*', switch: true },
      ];
    },
    code: "g.toggles = [{ id: 'case', label: 'Aa' }, { id: 'regex', label: '.*', switch: true }];",
  },
);
