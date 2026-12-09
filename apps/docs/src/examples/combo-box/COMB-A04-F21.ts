import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F21',
  'Collapsible Groups with Group-Level Selection',
  'Groups can be folded and a whole group selected from its header.',
  [
    ['multiple', true],
    ['checkboxes', true],
    ['group-by', 'team'],
    ['collapsible-groups', true],
    ['selectable-groups', true],
  ],
  {
    options: [
      {
        name: 'Ana Ruiz',
        mail: 'ana@example.com',
        team: 'Design',
        icon: '🎨',
        initials: 'AR',
        status: 'Online',
      },
      {
        name: 'Bo Chen',
        mail: 'bo@example.com',
        team: 'Design',
        icon: '🖌',
        initials: 'BC',
        status: 'Away',
      },
      {
        name: 'Cyd Park',
        mail: 'cyd@example.com',
        team: 'Platform',
        icon: '🛠',
        initials: 'CP',
        status: 'Busy',
      },
    ],
    setup: (box) => {
      box.textField = 'name';
      box.valueField = 'mail';
    },
  },
);
