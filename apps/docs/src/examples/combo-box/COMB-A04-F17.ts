import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F17',
  'Selected-Value Display Template (Single Mode)',
  'valueTemplate shows extra detail of the selected option beside the input.',
  [['default-value', 'ana@example.com']],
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
      box.valueTemplate = (item) => {
        const p = item as { initials: string; status: string };
        return `${p.initials} · ${p.status}`;
      };
    },
  },
);
