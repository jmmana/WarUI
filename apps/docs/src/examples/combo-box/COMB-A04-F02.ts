import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F02',
  'Sticky Group Headers',
  'Group headers stay at the top while their group scrolls.',
  [
    ['group-by', 'team'],
    ['sticky-groups', true],
    ['popup-max-height', '140'],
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
