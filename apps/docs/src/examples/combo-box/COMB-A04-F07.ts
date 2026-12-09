import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F07',
  'Option Icons',
  'Each option shows its icon.',
  [['icon-field', 'icon']],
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
