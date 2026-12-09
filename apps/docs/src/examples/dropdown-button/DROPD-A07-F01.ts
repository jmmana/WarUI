import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F01',
  'Right-to-left mirroring',
  'In right-to-left pages the control, menu and arrow keys mirror.',
  {
    setup: ({ d, button }) => {
      d.split = true;
      d.items = [
        {
          id: 'share',
          label: 'مشاركة',
          children: [{ id: 'mail', label: 'بريد' }],
        },
        { id: 'print', label: 'طباعة' },
      ];
      d.label = 'إجراءات';
      d.dir = 'rtl';
      button('Toggle direction', () => {
        d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "d.split = true;\nd.items = [{ id: 'share', label: 'مشاركة', children: [{ id: 'mail', label: 'بريد' }] }, { id: 'print', label: 'طباعة' }];\nd.label = 'إجراءات';\nd.dir = 'rtl';\nbutton('Toggle direction', () => { d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
