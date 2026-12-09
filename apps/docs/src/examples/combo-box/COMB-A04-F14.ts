import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F14',
  'Multi-Column Table-Style Options',
  'Options are laid out in columns under a header row.',
  [['popup-width', '30rem']],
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
      box.columns = [
        { field: 'name', header: 'Name', width: '8rem' },
        { field: 'mail', header: 'Mail' },
        { field: 'team', header: 'Team', width: '6rem' },
      ];
    },
  },
);
